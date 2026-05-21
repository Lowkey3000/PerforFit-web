"use client";

import { useEffect, useState, useCallback } from "react";
import { api, Profile, Measurement, Routine, WorkoutSession } from "@/lib/api";
import Sidebar from "@/components/dashboard/Sidebar";
import NewSessionModal from "@/components/modals/NewSessionModal";
import NewMeasurementModal from "@/components/modals/NewMeasurementModal";
import Link from "next/link";

function groupByMonth<T extends { created_at: string }>(items: T[]) {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const key = new Date(item.created_at).toLocaleDateString("es-CL", {
      month: "long", year: "numeric",
    });
    (acc[key] ??= []).push(item);
    return acc;
  }, {});
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-CL", {
    weekday: "short", day: "numeric", month: "short",
  });
}

function MonthLabel({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="text-[#666460]" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "2px", fontSize: "13px" }}>
        {label}
      </span>
      <div className="flex-1 h-px bg-white/[0.06]" />
    </div>
  );
}

function SessionRow({ s }: { s: WorkoutSession }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-white/[0.05] last:border-0 hover:bg-white/[0.02] rounded-lg px-2 -mx-2 transition-colors">
      <div className="w-9 h-9 rounded-lg bg-[#161616] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
        <i className="ti ti-barbell" style={{ fontSize: 16, color: "#C8F135" }} aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-[#F0EDE6] truncate">{s.routine?.name ?? "Sesión libre"}</p>
        <p className="text-[11px] text-[#666460] mt-[1px]">{formatDate(s.created_at)}</p>
      </div>
      {s.notes && <p className="hidden md:block text-[11px] text-[#666460] max-w-[180px] truncate">{s.notes}</p>}
      {s.duration_minutes && (
        <span className="text-[12px] text-[#C8F135] bg-[#C8F135]/10 border border-[#C8F135]/20 px-2 py-[2px] rounded flex-shrink-0">
          {s.duration_minutes} min
        </span>
      )}
    </div>
  );
}

function WeightRow({ m, prev }: { m: Measurement; prev?: Measurement }) {
  const diff = prev ? (m.weight - prev.weight).toFixed(1) : null;
  const up = diff && Number(diff) > 0;
  return (
    <div className="flex items-center gap-3 py-3 border-b border-white/[0.05] last:border-0 hover:bg-white/[0.02] rounded-lg px-2 -mx-2 transition-colors">
      <div className="w-9 h-9 rounded-lg bg-[#161616] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
        <i className="ti ti-scale" style={{ fontSize: 16, color: "#888" }} aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-[#F0EDE6]">{m.weight} kg</p>
        <p className="text-[11px] text-[#666460] mt-[1px]">{formatDate(m.created_at)}</p>
      </div>
      {diff && (
        <span className="text-[12px] flex-shrink-0" style={{ color: up ? "#FF5C5C" : "#C8F135" }}>
          {up ? "▲" : "▼"} {Math.abs(Number(diff))} kg
        </span>
      )}
    </div>
  );
}

export default function HistoryPage() {
  const [user, setUser] = useState<Profile | null>(null);
  const [measurementList, setMeasurementList] = useState<Measurement[]>([]);
  const [sessionList, setSessionList] = useState<WorkoutSession[]>([]);
  const [routineList, setRoutineList] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewSession, setShowNewSession] = useState(false);
  const [showNewMeasurement, setShowNewMeasurement] = useState(false);

  const loadData = useCallback(async () => {
    const [profileRes, sessionsRes, measurementsRes, routinesRes] = await Promise.allSettled([
      api.profile(), api.sessions(), api.measurements(), api.routines(),
    ]);
    if (profileRes.status === "fulfilled") setUser(profileRes.value);
    if (sessionsRes.status === "fulfilled") setSessionList(sessionsRes.value);
    if (measurementsRes.status === "fulfilled") setMeasurementList(measurementsRes.value);
    if (routinesRes.status === "fulfilled") setRoutineList(routinesRes.value);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const userName = user ? `${user.first_name} ${user.last_name}`.trim() : "Usuario";
  const today = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const sortedSessions = [...sessionList].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const sortedMeasurements = [...measurementList].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const sessionsByMonth = groupByMonth(sortedSessions);
  const measurementsByMonth = groupByMonth(sortedMeasurements);

  const totalDuration = sessionList.reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0);
  const avgDuration = sessionList.length > 0 ? Math.round(totalDuration / sessionList.length) : 0;
  const latestWeight = measurementList.length > 0 ? measurementList[measurementList.length - 1].weight : null;
  const firstWeight = measurementList.length > 1 ? measurementList[0].weight : null;
  const totalWeightChange = latestWeight && firstWeight ? (latestWeight - firstWeight).toFixed(1) : null;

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
        <div className="h-[52px] border-b border-white/[0.07] flex items-center justify-between px-7 flex-shrink-0">
          <span className="text-[20px] tracking-wide text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
            HISTORIAL
          </span>
          <div className="flex items-center gap-4">
            <span className="text-[12px] text-[#666460] capitalize">{today}</span>
            <button
              onClick={() => setShowNewSession(true)}
              className="flex items-center gap-[6px] px-[14px] py-[7px] rounded-lg text-[12px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity"
            >
              <i className="ti ti-plus" style={{ fontSize: 14 }} aria-hidden />
              Nueva sesión
            </button>
          </div>
        </div>

        <div className="p-7 flex flex-col gap-5">
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-[#0f0f0f] border border-[#C8F135]/28 rounded-xl p-5 bg-[#C8F135]/[0.07]">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Total sesiones</p>
              <p className="text-[28px] leading-none text-[#C8F135]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{sessionList.length}</p>
              <p className="text-[11px] text-[#666460] mt-1">registradas</p>
            </div>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Duración promedio</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{avgDuration > 0 ? avgDuration : "—"}</p>
              <p className="text-[11px] text-[#666460] mt-1">minutos por sesión</p>
            </div>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Tiempo total</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{totalDuration > 0 ? `${Math.round(totalDuration / 60)}h` : "—"}</p>
              <p className="text-[11px] text-[#666460] mt-1">{totalDuration} minutos</p>
            </div>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Cambio de peso</p>
              <p className="text-[28px] leading-none" style={{ fontFamily: "'Bebas Neue', sans-serif", color: totalWeightChange ? Number(totalWeightChange) < 0 ? "#C8F135" : "#FF5C5C" : "#F0EDE6" }}>
                {totalWeightChange ? `${Number(totalWeightChange) > 0 ? "+" : ""}${totalWeightChange} kg` : "—"}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">desde el inicio</p>
            </div>
          </div>

          <div className="grid gap-5" style={{ gridTemplateColumns: "1fr 340px" }}>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <div className="flex items-center justify-between mb-5">
                <p className="text-[13px] font-medium text-[#F0EDE6]">Sesiones de entrenamiento</p>
                <span className="text-[10px] tracking-[1px] uppercase text-[#666460] border border-white/[0.07] bg-[#161616] px-2 py-[2px] rounded">{sessionList.length} total</span>
              </div>
              {sortedSessions.length === 0 ? (
                <div className="py-10 flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#161616] border border-white/[0.07] flex items-center justify-center">
                    <i className="ti ti-barbell" style={{ fontSize: 22, color: "#444" }} aria-hidden />
                  </div>
                  <p className="text-[13px] text-[#666460]">Sin sesiones registradas aún</p>
                  <button onClick={() => setShowNewSession(true)} className="text-[12px] text-[#C8F135] hover:opacity-80 transition-opacity">
                    Registrar primera sesión →
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {Object.entries(sessionsByMonth).map(([month, sessions]) => (
                    <div key={month}>
                      <MonthLabel label={month} />
                      {sessions.map((s) => <SessionRow key={s.id} s={s} />)}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <div className="flex items-center justify-between mb-5">
                <p className="text-[13px] font-medium text-[#F0EDE6]">Registro de peso</p>
                <button onClick={() => setShowNewMeasurement(true)} className="text-[12px] px-3 py-[5px] rounded-lg bg-[#161616] border border-white/[0.07] text-[#F0EDE6] hover:border-white/20 transition-colors">
                  + Registrar
                </button>
              </div>
              {sortedMeasurements.length === 0 ? (
                <div className="py-8 flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#161616] border border-white/[0.07] flex items-center justify-center">
                    <i className="ti ti-scale" style={{ fontSize: 22, color: "#444" }} aria-hidden />
                  </div>
                  <p className="text-[13px] text-[#666460]">Sin medidas registradas</p>
                  <button onClick={() => setShowNewMeasurement(true)} className="text-[12px] text-[#C8F135] hover:opacity-80 transition-opacity">
                    Agregar primera medida →
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {Object.entries(measurementsByMonth).map(([month, measurements]) => (
                    <div key={month}>
                      <MonthLabel label={month} />
                      {measurements.map((m, i) => <WeightRow key={m.id} m={m} prev={measurements[i + 1]} />)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <NewSessionModal open={showNewSession} onClose={() => setShowNewSession(false)} onSuccess={loadData} routines={routineList} />
      <NewMeasurementModal open={showNewMeasurement} onClose={() => setShowNewMeasurement(false)} onSuccess={loadData} />
    </div>
  );
}