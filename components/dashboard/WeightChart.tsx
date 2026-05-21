"use client";

import { useEffect, useRef } from "react";
import type { Measurement } from "@/lib/api";

interface Props {
  measurements: Measurement[];
}

export default function WeightChart({ measurements }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);

  useEffect(() => {
    if (!canvasRef.current || measurements.length === 0) return;

    const sorted = [...measurements]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .slice(-10);

    const labels = sorted.map((m) =>
      new Date(m.created_at).toLocaleDateString("es-CL", { day: "numeric", month: "short" })
    );
    const data = sorted.map((m) => m.weight);

    const loadChart = async () => {
      const { Chart, registerables } = await import("chart.js");
      Chart.register(...registerables);

      if (chartRef.current) chartRef.current.destroy();

      const ctx = canvasRef.current!.getContext("2d")!;
      const gradient = ctx.createLinearGradient(0, 0, 0, 160);
      gradient.addColorStop(0, "rgba(200,241,53,0.15)");
      gradient.addColorStop(1, "rgba(200,241,53,0)");

      chartRef.current = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              data,
              borderColor: "#C8F135",
              borderWidth: 2,
              pointBackgroundColor: "#C8F135",
              pointRadius: 3,
              pointHoverRadius: 5,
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
              bodyColor: "#C8F135",
              callbacks: {
                label: (c) => c.parsed.y.toFixed(1) + " kg",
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
                callback: (v) => Number(v).toFixed(1) + " kg",
              },
            },
          },
        },
      });
    };

    loadChart();
    return () => { chartRef.current?.destroy(); };
  }, [measurements]);

  if (measurements.length === 0) {
    return (
      <div className="h-[160px] flex items-center justify-center text-[13px] text-[#666460]">
        Sin medidas registradas aún
      </div>
    );
  }

  return <canvas ref={canvasRef} className="h-[160px]" />;
}