"use client";

import { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { api } from "@/lib/api";
import type { Measurement, Profile } from "@/lib/api";

// ─── Gráfico multi-métrica ────────────────────────────────────────────────────

type MetricKey = "weight" | "body_fat";

function MetricChart({
  measurements,
  metric,
}: {
  measurements: Measurement[];
  metric: MetricKey;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);

  const colors: Record<MetricKey, string> = {
    weight: "#C8F135",
    body_fat: "#FF8A50",
  };

  const labels_map: Record<MetricKey, string> = {
    weight: "kg",
    body_fat: "%",
  };

  useEffect(() => {
    const data = measurements.filter((m) => m[metric] != null);
    if (!canvasRef.current || data.length === 0) return;

    const sorted = [...data].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    const loadChart = async () => {
      const { Chart, registerables } = await import("chart.js");
      Chart.register(...registerables);

      if (chartRef.current) chartRef.current.destroy();

      const ctx = canvasRef.current!.getContext("2d")!;
      const color = colors[metric];
      const unit = labels_map[metric];

      const gradient = ctx.createLinearGradient(0, 0, 0, 200);
      gradient.addColorStop(0, color + "26");
      gradient.addColorStop(1, color + "00");

      chartRef.current = new Chart(ctx, {
        type: "line",
        data: {
          labels: sorted.map((m) =>
            new Date(m.created_at).toLocaleDateString("es-CL", {
              day: "numeric",
              month: "short",
            })
          ),
          datasets: [
            {
              data: sorted.map((m) => m[metric]),
              borderColor: color,
              borderWidth: 2,
              pointBackgroundColor: color,
              pointRadius: 4,
              pointHoverRadius: 6,
              fill: true,
              backgroundColor: gradient,
              tension: 0.4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#161616",
              borderColor: "rgba(255,255,255,0.08)",
              borderWidth: 1,
              titleColor: "#F0EDE6",
              bodyColor: color,
              callbacks: {
                label: (c) => `${Number(c.parsed.y).toFixed(1)} ${unit}`,
              },
            },
          },
          scales: {
            x: {
              grid: { color: "rgba(255,255,255,0.04)" },
              ticks: { color: "#666460", font: { size: 11 } },
            },
            y: {
              grid: { color: "rgba(255,255,255,0.04)" },
              ticks: {
                color: "#666460",
                font: { size: 11 },
                callback: (v) => `${Number(v).toFixed(1)} ${unit}`,
              },
            },
          },
        },
      });
    };

    loadChart();
    return () => {
      chartRef.current?.destroy();
    };
  }, [measurements, metric]);

  const hasData = measurements.some((m) => m[metric] != null);
  return (
    <div className="relative h-[200px]">
      {!hasData ? (
        <div className="absolute inset-0 flex items-center justify-center text-[13px] text-[#666460]">
          Sin datos aún
        </div>
      ) : null}
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}

// ─── Modal nueva medida ───────────────────────────────────────────────────────

function NewMeasurementModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (m: Measurement) => void;
}) {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!weight.trim()) return setError("El peso es obligatorio");
    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) return setError("Peso inválido");

    setLoading(true);
    try {
      const m = await api.createMeasurement({
        weight: w,
        height: height ? parseFloat(height) : undefined,
        body_fat: bodyFat ? parseFloat(bodyFat) : undefined,
      });
      onCreated(m);
    } catch {
      setError("Error al guardar la medida");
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
          <h2 className="text-[16px] font-medium text-[#F0EDE6]">Nueva medida</h2>
          <button onClick={onClose} className="text-[#666460] hover:text-[#F0EDE6] transition-colors">
            <i className="ti ti-x" style={{ fontSize: 18 }} aria-hidden />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {[
            { label: "Peso (kg) *", value: weight, set: setWeight, placeholder: "Ej: 75.5" },
            { label: "Talla (cm)", value: height, set: setHeight, placeholder: "Ej: 175" },
            { label: "Grasa corporal (%)", value: bodyFat, set: setBodyFat, placeholder: "Ej: 18.5" },
          ].map(({ label, value, set, placeholder }) => (
            <div key={label}>
              <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">
                {label}
              </label>
              <input
                type="number"
                step="0.1"
                value={value}
                onChange={(e) => set(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
            </div>
          ))}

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
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MeasurementsPage() {
  const [user, setUser] = useState<Profile | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [activeMetric, setActiveMetric] = useState<MetricKey>("weight");

  useEffect(() => {
    Promise.allSettled([api.profile(), api.measurements()]).then(([p, m]) => {
      if (p.status === "fulfilled") setUser(p.value);
      if (m.status === "fulfilled")
        setMeasurements(
          [...m.value].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
        );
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

  const sorted = [...measurements].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  const latest = sorted[sorted.length - 1];
  const prev = sorted[sorted.length - 2];
  const weightDiff = latest && prev ? (latest.weight - prev.weight).toFixed(1) : null;
  const weightNeg = weightDiff ? Number(weightDiff) < 0 : false;

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar esta medida?")) return;
    try {
      await api.deleteMeasurement(id);
      setMeasurements((prev) => prev.filter((m) => m.id !== id));
    } catch {
      // silent
    }
  };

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
            MEDIDAS
          </span>
          <div className="flex items-center gap-4">
            <span className="text-[12px] text-[#666460] capitalize">{today}</span>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-[6px] px-[14px] py-[7px] rounded-lg text-[12px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity"
            >
              <i className="ti ti-plus" style={{ fontSize: 14 }} aria-hidden />
              Nueva medida
            </button>
          </div>
        </div>

        <div className="p-7 flex flex-col gap-5">
          {/* Stats actuales */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#0f0f0f] border border-[#C8F135]/28 rounded-xl p-5 bg-[#C8F135]/[0.07]">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Peso actual</p>
              <p className="text-[28px] leading-none text-[#C8F135]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {latest ? `${latest.weight} kg` : "—"}
              </p>
              {weightDiff && (
                <p className="text-[11px] mt-1" style={{ color: weightNeg ? "#C8F135" : "#FF5C5C" }}>
                  {weightNeg ? "" : "+"}
                  {weightDiff} kg desde la última medida
                </p>
              )}
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Talla</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {latest?.height ? `${latest.height} cm` : "—"}
              </p>
              {latest?.height && latest?.weight && (
                <p className="text-[11px] text-[#666460] mt-1">
                  IMC: {(latest.weight / Math.pow(latest.height / 100, 2)).toFixed(1)}
                </p>
              )}
            </div>

            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Grasa corporal</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {latest?.body_fat ? `${latest.body_fat}%` : "—"}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">{measurements.length} medidas registradas</p>
            </div>
          </div>

          {/* Gráfico */}
          <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[13px] font-medium text-[#F0EDE6]">Evolución</p>
              <div className="flex gap-2">
                {(["weight", "body_fat"] as MetricKey[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setActiveMetric(m)}
                    className={`text-[11px] px-3 py-[4px] rounded-lg border transition-colors ${
                      activeMetric === m
                        ? m === "weight"
                          ? "bg-[#C8F135]/10 text-[#C8F135] border-[#C8F135]/28"
                          : "bg-[#FF8A50]/10 text-[#FF8A50] border-[#FF8A50]/28"
                        : "bg-[#161616] text-[#666460] border-white/[0.07] hover:text-[#F0EDE6]"
                    }`}
                  >
                    {m === "weight" ? "Peso" : "Grasa corporal"}
                  </button>
                ))}
              </div>
            </div>
            <MetricChart measurements={sorted} metric={activeMetric} />
          </div>

          {/* Historial tabla */}
          <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.05]">
              <p className="text-[13px] font-medium text-[#F0EDE6]">Historial</p>
            </div>

            {loading ? (
              <div className="p-5 flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-[52px] bg-[#161616] rounded-lg animate-pulse" />
                ))}
              </div>
            ) : measurements.length === 0 ? (
              <div className="p-10 text-center">
                <i className="ti ti-chart-line" style={{ fontSize: 32, color: "#333" }} aria-hidden />
                <p className="text-[13px] text-[#666460] mt-3">Sin medidas registradas</p>
              </div>
            ) : (
              <>
                {/* Header tabla */}
                <div className="grid px-5 py-2 border-b border-white/[0.05]" style={{ gridTemplateColumns: "1fr 80px 80px 80px 36px" }}>
                  {["Fecha", "Peso", "Talla", "Grasa", ""].map((h) => (
                    <p key={h} className="text-[10px] text-[#666460] uppercase tracking-[0.5px]">{h}</p>
                  ))}
                </div>

                {measurements.map((m, i) => (
                  <div
                    key={m.id}
                    className={`grid items-center px-5 py-[12px] hover:bg-[#161616] transition-colors ${
                      i !== measurements.length - 1 ? "border-b border-white/[0.05]" : ""
                    }`}
                    style={{ gridTemplateColumns: "1fr 80px 80px 80px 36px" }}
                  >
                    <p className="text-[13px] text-[#F0EDE6]">
                      {new Date(m.created_at).toLocaleDateString("es-CL", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <p className="text-[13px] text-[#C8F135] font-medium">{m.weight} kg</p>
                    <p className="text-[13px] text-[#F0EDE6]">{m.height ? `${m.height} cm` : "—"}</p>
                    <p className="text-[13px] text-[#F0EDE6]">{m.body_fat ? `${m.body_fat}%` : "—"}</p>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="text-[#444] hover:text-[#FF5C5C] transition-colors justify-self-end"
                    >
                      <i className="ti ti-trash" style={{ fontSize: 14 }} aria-hidden />
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <NewMeasurementModal
          onClose={() => setShowModal(false)}
          onCreated={(m) => {
            setMeasurements((prev) =>
              [m, ...prev].sort(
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