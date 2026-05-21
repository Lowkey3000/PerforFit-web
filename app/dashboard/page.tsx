"use client";

import { useEffect, useState, useCallback } from "react";
import { api, Profile, Measurement, Routine, WorkoutSession } from "@/lib/api";
import Sidebar from "@/components/dashboard/Sidebar";
import WeightChart from "@/components/dashboard/WeightChart";
import NewRoutineModal from "@/components/modals/NewRoutineModal";
import NewSessionModal from "@/components/modals/NewSessionModal";
import NewMeasurementModal from "@/components/modals/NewMeasurementModal";
import Link from "next/link";

export default function DashboardPage() {
  const [user, setUser] = useState<Profile | null>(null);
  const [weights, setWeights] = useState<Measurement[]>([]);
  const [routineList, setRoutineList] = useState<Routine[]>([]);
  const [sessionList, setSessionList] = useState<WorkoutSession[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [showNewRoutine, setShowNewRoutine] = useState(false);
  const [showNewSession, setShowNewSession] = useState(false);
  const [showNewMeasurement, setShowNewMeasurement] = useState(false);

  const loadData = useCallback(async () => {
    const [profileRes, measurementsRes, routinesRes, sessionsRes] = await Promise.allSettled([
      api.profile(),
      api.measurements(),
      api.routines(),
      api.sessions(),
    ]);
    if (profileRes.status === "fulfilled") setUser(profileRes.value);
    if (measurementsRes.status === "fulfilled") setWeights(measurementsRes.value);
    if (routinesRes.status === "fulfilled") setRoutineList(routinesRes.value);
    if (sessionsRes.status === "fulfilled") setSessionList(sessionsRes.value);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Derived values
  const latestWeight = weights.length > 0 ? weights[weights.length - 1].weight : null;
  const prevWeight = weights.length > 1 ? weights[weights.length - 2].weight : null;
  const weightDiff = latestWeight && prevWeight ? (latestWeight - prevWeight).toFixed(1) : null;
  const activeRoutines = routineList.filter((r) => r.is_active);
  const recentSessions = sessionList.slice(0, 4);
  const thisMonthSessions = sessionList.filter((s) => {
    const d = new Date(s.created_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const userName = user ? `${user.first_name} ${user.last_name}`.trim() : "Usuario";
  const today = new Date().toLocaleDateString("es-CL", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#090909] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#C8F135]/30 border-t-[#C8F135] animate-spin" />
          <p className="text-[12px] text-[#666460]">Cargando...</p>
        </div>
      </div>
    );
  }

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
            DASHBOARD
          </span>
          <div className="flex items-center gap-4">
            <span className="text-[12px] text-[#666460] capitalize">{today}</span>
            <Link
              href="/dashboard/ai"
              className="flex items-center gap-[6px] px-[14px] py-[7px] rounded-lg text-[12px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity"
            >
              <i className="ti ti-sparkles" style={{ fontSize: 14 }} aria-hidden />
              Generar plan IA
            </Link>
          </div>
        </div>

        <div className="p-7 flex flex-col gap-5">

          {/* STAT CARDS */}
          <div className="grid grid-cols-4 gap-3">
            {/* Peso actual — abre modal de medición */}
            <button
              onClick={() => setShowNewMeasurement(true)}
              className="bg-[#0f0f0f] border border-[#C8F135]/28 rounded-xl p-5 bg-[#C8F135]/[0.07] text-left hover:border-[#C8F135]/50 transition-colors group"
            >
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2 flex items-center justify-between">
                Peso actual
                <i className="ti ti-plus opacity-0 group-hover:opacity-100 transition-opacity text-[#C8F135]" style={{ fontSize: 12 }} />
              </p>
              <p className="text-[28px] leading-none text-[#C8F135]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {latestWeight ? `${latestWeight} kg` : "—"}
              </p>
              {weightDiff && (
                <p className="text-[11px] mt-1" style={{ color: Number(weightDiff) < 0 ? "#C8F135" : "#FF5C5C" }}>
                  {Number(weightDiff) < 0 ? "" : "+"}{weightDiff} kg
                </p>
              )}
            </button>

            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Sesiones este mes</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {thisMonthSessions.length}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">sesiones completadas</p>
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Total sesiones</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {sessionList.length}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">historial completo</p>
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Rutinas activas</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {activeRoutines.length}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">de {routineList.length} totales</p>
            </div>
          </div>

          {/* AI BANNER */}
          <div className="bg-[#C8F135]/10 border border-[#C8F135]/28 rounded-xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#C8F135]/15 border border-[#C8F135]/28 flex items-center justify-center text-lg flex-shrink-0">
              🧠
            </div>
            <div>
              <p className="text-[13px] font-semibold text-[#C8F135] mb-[2px]">IA Coach activo</p>
              <p className="text-[12px] leading-[1.5]" style={{ color: "rgba(200,241,53,0.7)" }}>
                Llama 3.1 puede generar un plan personalizado basado en tu progreso real.
              </p>
            </div>
            <Link
              href="/dashboard/ai"
              className="ml-auto px-[14px] py-[7px] rounded-lg text-[12px] font-medium text-[#C8F135] border border-[#C8F135]/28 hover:bg-[#C8F135]/10 transition-colors flex-shrink-0"
            >
              Ver plan →
            </Link>
          </div>

          {/* CHART + SESSIONS */}
          <div className="grid gap-5" style={{ gridTemplateColumns: "1fr 340px" }}>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[13px] font-medium text-[#F0EDE6]">Progreso de peso</p>
                <span className="text-[10px] tracking-[1px] uppercase text-[#C8F135] border border-[#C8F135]/28 bg-[#C8F135]/10 px-2 py-[2px] rounded">
                  Últimas medidas
                </span>
              </div>
              <div className="h-[160px]">
                <WeightChart measurements={weights} />
              </div>
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[13px] font-medium text-[#F0EDE6]">Sesiones recientes</p>
                <Link href="/dashboard/history" className="text-[12px] text-[#666460] hover:text-[#F0EDE6] transition-colors">
                  Ver todas →
                </Link>
              </div>
              {recentSessions.length === 0 ? (
                <div className="py-6 flex flex-col items-center gap-3">
                  <p className="text-[13px] text-[#666460]">Sin sesiones registradas aún</p>
                  <button
                    onClick={() => setShowNewSession(true)}
                    className="text-[12px] text-[#C8F135] hover:opacity-80 transition-opacity"
                  >
                    Registrar primera sesión →
                  </button>
                </div>
              ) : (
                recentSessions.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 py-[10px] border-b border-white/[0.05] last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-[#161616] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
                      <i className="ti ti-barbell" style={{ fontSize: 14, color: "#C8F135" }} aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#F0EDE6] truncate">
                        {s.routine?.name ?? "Sesión libre"}
                      </p>
                      <p className="text-[11px] text-[#666460]">
                        {new Date(s.created_at).toLocaleDateString("es-CL")}
                      </p>
                    </div>
                    {s.duration_minutes && (
                      <span className="ml-auto text-[12px] text-[#666460] flex-shrink-0">
                        {s.duration_minutes} min
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ROUTINES */}
          <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[13px] font-medium text-[#F0EDE6]">Mis rutinas</p>
              <button
                onClick={() => setShowNewRoutine(true)}
                className="text-[12px] px-3 py-[5px] rounded-lg bg-[#161616] border border-white/[0.07] text-[#F0EDE6] hover:border-white/20 transition-colors"
              >
                + Nueva rutina
              </button>
            </div>
            {routineList.length === 0 ? (
              <div className="py-4 flex flex-col items-center gap-3">
                <p className="text-[13px] text-[#666460]">Sin rutinas creadas aún</p>
                <button
                  onClick={() => setShowNewRoutine(true)}
                  className="text-[12px] text-[#C8F135] hover:opacity-80 transition-opacity"
                >
                  Crear primera rutina →
                </button>
              </div>
            ) : (
              routineList.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-[10px] border-b border-white/[0.05] last:border-0">
                  <div>
                    <p className="text-[13px] font-medium text-[#F0EDE6]">{r.name}</p>
                    <p className="text-[11px] text-[#666460] mt-[2px]">
                      {r.exercises_count ?? 0} ejercicios
                      {r.description ? ` · ${r.description}` : ""}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-[3px] rounded font-medium ${
                      r.is_active
                        ? "bg-[#C8F135]/10 text-[#C8F135] border border-[#C8F135]/28"
                        : "bg-[#161616] text-[#666460] border border-white/[0.07]"
                    }`}
                  >
                    {r.is_active ? "Activa" : "Pausada"}
                  </span>
                </div>
              ))
            )}
          </div>

        </div>
      </div>

      {/* Modals */}
      <NewRoutineModal
        open={showNewRoutine}
        onClose={() => setShowNewRoutine(false)}
        onSuccess={loadData}
      />
      <NewSessionModal
        open={showNewSession}
        onClose={() => setShowNewSession(false)}
        onSuccess={loadData}
        routines={routineList}
      />
      <NewMeasurementModal
        open={showNewMeasurement}
        onClose={() => setShowNewMeasurement(false)}
        onSuccess={loadData}
      />
    </div>
  );
}