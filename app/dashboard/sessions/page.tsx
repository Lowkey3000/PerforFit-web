"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { api } from "@/lib/api";
import type { WorkoutSession, Routine, Profile } from "@/lib/api";

// ─── Modal nueva sesión ───────────────────────────────────────────────────────

function NewSessionModal({
  routines,
  onClose,
  onCreated,
}: {
  routines: Routine[];
  onClose: () => void;
  onCreated: (s: WorkoutSession) => void;
}) {
  const [routineId, setRoutineId] = useState<string>("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const s = await api.createSession({
        routine_id: routineId ? Number(routineId) : undefined,
        duration_minutes: duration ? Number(duration) : undefined,
        notes: notes.trim() || undefined,
      });
      onCreated(s);
    } catch {
      setError("Error al registrar la sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[#0f0f0f] border border-white/[0.1] rounded-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[16px] font-medium text-[#F0EDE6]">Registrar sesión</h2>
          <button
            onClick={onClose}
            className="text-[#666460] hover:text-[#F0EDE6] transition-colors"
          >
            <i className="ti ti-x" style={{ fontSize: 18 }} aria-hidden />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">
              Rutina
            </label>
            <select
              value={routineId}
              onChange={(e) => setRoutineId(e.target.value)}
              className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] outline-none focus:border-white/20 transition-colors"
            >
              <option value="">Sesión libre (sin rutina)</option>
              {routines.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">
              Duración (minutos)
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Ej: 60"
              min={1}
              className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
            />
          </div>

          <div>
            <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">
              Notas
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Cómo fue el entrenamiento..."
              rows={3}
              className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors resize-none"
            />
          </div>

          {error && <p className="text-[12px] text-[#FF5C5C]">{error}</p>}

          <div className="flex gap-3 mt-1">
            <button
              onClick={onClose}
              className="flex-1 py-[9px] rounded-lg text-[13px] text-[#666460] bg-[#161616] border border-white/[0.07] hover:text-[#F0EDE6] transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-[9px] rounded-lg text-[13px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? "Guardando..." : "Registrar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function formatDuration(minutes?: number) {
  if (!minutes) return null;
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function groupByMonth(sessions: WorkoutSession[]) {
  const groups: Record<string, WorkoutSession[]> = {};
  sessions.forEach((s) => {
    const key = new Date(s.created_at).toLocaleDateString("es-CL", {
      month: "long",
      year: "numeric",
    });
    if (!groups[key]) groups[key] = [];
    groups[key].push(s);
  });
  return groups;
}

export default function SessionsPage() {
  const [user, setUser] = useState<Profile | null>(null);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    Promise.allSettled([api.profile(), api.sessions(), api.routines()]).then(([p, s, r]) => {
      if (p.status === "fulfilled") setUser(p.value);
      if (s.status === "fulfilled")
        setSessions(
          [...s.value].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
        );
      if (r.status === "fulfilled") setRoutines(r.value);
      setLoading(false);
    });
  }, []);

  const userName = user ? `${user.first_name} ${user.last_name}`.trim() : "Usuario";
  const today = new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar esta sesión?")) return;
    try {
      await api.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch {
      // silent
    }
  };

  // Stats
  const thisMonth = sessions.filter((s) => {
    const d = new Date(s.created_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const totalMinutes = sessions.reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0);
  const avgMinutes = sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0;

  const grouped = groupByMonth(sessions);

  return (
    <div className="flex min-h-screen bg-[#090909]">
      <Sidebar userName={userName} fitnessLevel={user?.fitness_level ?? "beginner"} />

      <div className="flex-1 flex flex-col overflow-auto">
        {/* Topbar */}
        <div className="h-[52px] border-b border-white/[0.07] flex items-center justify-between px-7 flex-shrink-0">
          <span
            className="text-[20px] tracking-wide text-[#F0EDE6]"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            SESIONES
          </span>
          <div className="flex items-center gap-4">
            <span className="text-[12px] text-[#666460] capitalize">{today}</span>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-[6px] px-[14px] py-[7px] rounded-lg text-[12px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity"
            >
              <i className="ti ti-plus" style={{ fontSize: 14 }} aria-hidden />
              Registrar sesión
            </button>
          </div>
        </div>

        <div className="p-7 flex flex-col gap-5">
          {/* Stats */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-[#0f0f0f] border border-[#C8F135]/28 rounded-xl p-5 bg-[#C8F135]/[0.07]">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Este mes</p>
              <p className="text-[28px] leading-none text-[#C8F135]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {thisMonth.length}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">sesiones</p>
            </div>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Total sesiones</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {sessions.length}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">historial completo</p>
            </div>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Tiempo total</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {Math.round(totalMinutes / 60)}h
              </p>
              <p className="text-[11px] text-[#666460] mt-1">{totalMinutes} minutos</p>
            </div>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Promedio</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {avgMinutes}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">min por sesión</p>
            </div>
          </div>

          {/* Lista agrupada por mes */}
          {loading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-[72px] bg-[#0f0f0f] rounded-xl animate-pulse border border-white/[0.07]" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-10 text-center">
              <i className="ti ti-player-play" style={{ fontSize: 32, color: "#333" }} aria-hidden />
              <p className="text-[13px] text-[#666460] mt-3">No hay sesiones registradas aún</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-4 px-4 py-[8px] rounded-lg text-[12px] font-semibold bg-[#C8F135] text-[#0a0a0a]"
              >
                Registrar primera sesión
              </button>
            </div>
          ) : (
            Object.entries(grouped).map(([month, monthSessions]) => (
              <div key={month}>
                <div className="flex items-center gap-3 mb-3">
                  <p
                    className="text-[13px] capitalize text-[#F0EDE6]"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em" }}
                  >
                    {month}
                  </p>
                  <span className="text-[11px] text-[#666460]">
                    {monthSessions.length} sesión{monthSessions.length !== 1 ? "es" : ""}
                  </span>
                  <div className="flex-1 h-px bg-white/[0.05]" />
                </div>

                <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl overflow-hidden">
                  {monthSessions.map((s, i) => (
                    <div
                      key={s.id}
                      className={`flex items-center gap-4 px-5 py-[14px] hover:bg-[#161616] transition-colors ${
                        i !== monthSessions.length - 1 ? "border-b border-white/[0.05]" : ""
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#161616] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
                        <i
                          className="ti ti-barbell"
                          style={{ fontSize: 18, color: "#C8F135" }}
                          aria-hidden
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-medium text-[#F0EDE6]">
                          {s.routine?.name ?? "Sesión libre"}
                        </p>
                        <p className="text-[11px] text-[#666460] mt-[2px]">
                          {new Date(s.created_at).toLocaleDateString("es-CL", {
                            weekday: "long",
                            day: "numeric",
                            month: "short",
                          })}
                          {s.notes && ` · ${s.notes.slice(0, 60)}${s.notes.length > 60 ? "…" : ""}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 flex-shrink-0">
                        {s.duration_minutes && (
                          <div className="text-right">
                            <p className="text-[13px] font-medium text-[#F0EDE6]">
                              {formatDuration(s.duration_minutes)}
                            </p>
                            <p className="text-[11px] text-[#666460]">duración</p>
                          </div>
                        )}
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="text-[#666460] hover:text-[#FF5C5C] transition-colors"
                          title="Eliminar sesión"
                        >
                          <i className="ti ti-trash" style={{ fontSize: 16 }} aria-hidden />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <NewSessionModal
          routines={routines}
          onClose={() => setShowModal(false)}
          onCreated={(s) => {
            setSessions((prev) =>
              [s, ...prev].sort(
                (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              )
            );
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}