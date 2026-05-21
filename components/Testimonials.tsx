"use client";

import { useEffect, useRef } from "react";

type Testimonial = {
  name: string;
  role: string;
  avatar: string;
  avatarBg: string;
  avatarFg: string;
  quote: string;
  weeks: string;
  stats: { v: string; k: string; color: "green" | "red" | "blue" }[];
  stars: number;
};

const testimonials: Testimonial[] = [
  {
    name: "Matías R.", role: "Powerlifter · 2 años",
    avatar: "MR", avatarBg: "#1a2e0a", avatarFg: "#C8F135",
    quote: "Llevaba 4 meses con el press banca estancado. La IA detectó que mi volumen era excesivo y me propuso una semana de descarga. En 3 semanas rompí mi PR personal.",
    weeks: "12 semanas", stars: 5,
    stats: [{ v: "+18kg", k: "Banca", color: "green" }, { v: "-8 sem", k: "al PR", color: "blue" }],
  },
  {
    name: "Sofía L.", role: "Fitness · Pérdida de peso",
    avatar: "SL", avatarBg: "#0a1a2e", avatarFg: "#64b5f6",
    quote: "Me encanta que no manda mis datos a ningún servidor. Todo corre en mi PC. La IA me ajustó calorías y rutina cuando detectó que perdía masa muscular.",
    weeks: "16 semanas", stars: 5,
    stats: [{ v: "−6.2kg", k: "Grasa", color: "green" }, { v: "+2.1kg", k: "Músculo", color: "blue" }],
  },
  {
    name: "Diego M.", role: "Desarrollador · Usuario técnico",
    avatar: "DM", avatarBg: "#1a0a2e", avatarFg: "#9575cd",
    quote: "La API REST con Swagger es una joya. Conecté mis propios scripts de análisis en Python en 20 minutos. El JWT funciona perfecto y el código está muy limpio.",
    weeks: "Dev feedback", stars: 5,
    stats: [{ v: "48", k: "Endpoints", color: "green" }, { v: "<20m", k: "Integración", color: "blue" }],
  },
  {
    name: "Valentina K.", role: "CrossFit · 3 años",
    avatar: "VK", avatarBg: "#2e1a0a", avatarFg: "#ffb74d",
    quote: "Registrar WODs nunca fue tan fácil. El historial completo le permite a la IA ver patrones de fatiga que yo no notaba. Bajé mis tiempos en metcons un 12%.",
    weeks: "10 semanas", stars: 5,
    stats: [{ v: "−12%", k: "Tiempos", color: "green" }, { v: "+9%", k: "Fuerza", color: "blue" }],
  },
  {
    name: "Rodrigo P.", role: "Coach · Box 15 atletas",
    avatar: "RP", avatarBg: "#0a2e1a", avatarFg: "#4db6ac",
    quote: "Con el plan Team manejo 15 atletas desde un panel. Cada uno tiene su IA personalizada y yo veo el progreso de todos en tiempo real. Ahorré horas de planificación.",
    weeks: "Plan Team", stars: 5,
    stats: [{ v: "15", k: "Atletas", color: "green" }, { v: "−5h", k: "sem planif.", color: "blue" }],
  },
  {
    name: "Lucía F.", role: "Levantadora olímpica",
    avatar: "LF", avatarBg: "#2e0a1a", avatarFg: "#f06292",
    quote: "Lo que más me sorprendió fue la personalización semanal automática. Detección de ciclos de fatiga, ajuste de cargas, progresión de accesorios. Siente que es un entrenador real.",
    weeks: "8 semanas", stars: 5,
    stats: [{ v: "+14kg", k: "Clean & Jerk", color: "green" }, { v: "8 sem", k: "al objetivo", color: "blue" }],
  },
  {
    name: "Andrés T.", role: "Gym home · Sin coach",
    avatar: "AT", avatarBg: "#1a2a0a", avatarFg: "#C8F135",
    quote: "Entrenaba solo sin saber si progresaba bien. Con PerforFit la IA se convirtió en mi coach digital. Los gráficos de medidas corporales me motivan a no faltar.",
    weeks: "20 semanas", stars: 5,
    stats: [{ v: "+7kg", k: "Masa musc.", color: "green" }, { v: "−4.5kg", k: "Grasa", color: "red" }],
  },
  {
    name: "Camila H.", role: "Runners · Trail",
    avatar: "CH", avatarBg: "#0a2a2e", avatarFg: "#64b5f6",
    quote: "Adapté PerforFit para mi entrenamiento de trail. La API es tan flexible que pude añadir campos de elevación y ritmo cardíaco. La IA los incorporó al plan en el siguiente ciclo.",
    weeks: "14 semanas", stars: 5,
    stats: [{ v: "−4min", k: "10K", color: "green" }, { v: "x2", k: "Fondo", color: "blue" }],
  },
];

const statColors = {
  green: "text-[#C8F135]",
  red: "text-[#ff6b6b]",
  blue: "text-[#64b5f6]",
};

const proofCounters = [
  { id: "p-atletas", target: 1240, suffix: "+", label: "Atletas activos" },
  { id: "p-kg", target: 8300, suffix: "+", label: "Kg de grasa perdidos" },
  { id: "p-planes", target: 6100, suffix: "+", label: "Planes generados por IA" },
];

function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <div className="w-[300px] flex-shrink-0 bg-[#111] border border-white/[0.07] rounded-2xl p-[22px] hover:border-[#C8F135]/25 transition-colors duration-300 cursor-default">
      <div className="inline-flex items-center gap-[5px] text-[10px] tracking-[1px] uppercase text-[#C8F135] bg-[#C8F135]/[0.07] border border-[#C8F135]/20 rounded px-2 py-[2px] mb-3">
        <span className="w-[5px] h-[5px] rounded-full bg-[#C8F135] block" />
        {t.weeks}
      </div>
      <div className="text-[#C8F135] text-[11px] tracking-[1px] mb-3">{"★".repeat(t.stars)}</div>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold flex-shrink-0" style={{ background: t.avatarBg, color: t.avatarFg }}>
          {t.avatar}
        </div>
        <div>
          <div className="text-[14px] font-semibold text-[#F0EDE6]">{t.name}</div>
          <div className="text-[12px] text-[#555] mt-[1px]">{t.role}</div>
        </div>
      </div>
      <p className="text-[13px] leading-[1.65] text-[#888] mb-4">{t.quote}</p>
      <div className="flex gap-2 flex-wrap">
        {t.stats.map((s) => (
          <div key={s.k} className="bg-[#0e0e0e] border border-white/[0.06] rounded-lg px-3 py-2">
            <div className={`font-['Bebas_Neue'] text-[20px] leading-none ${statColors[s.color]}`}>{s.v}</div>
            <div className="text-[10px] text-[#444] uppercase tracking-[.5px] mt-1">{s.k}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MarqueeRow({ items, reverse }: { items: Testimonial[]; reverse?: boolean }) {
  const doubled = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden relative">
      <div className="absolute left-0 top-0 bottom-0 w-24 z-10 pointer-events-none bg-gradient-to-r from-[#090909] to-transparent" />
      <div className="absolute right-0 top-0 bottom-0 w-24 z-10 pointer-events-none bg-gradient-to-l from-[#090909] to-transparent" />
      <div
        className={`flex gap-4 w-max ${reverse ? "animate-marquee-reverse" : "animate-marquee"} hover:[animation-play-state:paused]`}
      >
        {doubled.map((t, i) => (
          <TestimonialCard key={i} t={t} />
        ))}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const proofRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          proofCounters.forEach(({ id, target, suffix }) => {
            const el = document.getElementById(id);
            if (!el) return;
            let start: number | null = null;
            const step = (ts: number) => {
              if (!start) start = ts;
              const p = Math.min((ts - start) / 2000, 1);
              const ease = 1 - Math.pow(1 - p, 3);
              el.textContent = Math.round(ease * target) + suffix;
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (proofRef.current) obs.observe(proofRef.current);
    return () => obs.disconnect();
  }, []);

  const row1 = testimonials.slice(0, 4);
  const row2 = testimonials.slice(4);

  return (
    <section id="testimonials" className="py-24 overflow-hidden">
      <div className="px-6 md:px-10 max-w-5xl mx-auto mb-14">
        <p className="text-[11px] font-medium tracking-[2px] uppercase text-[#C8F135] mb-3">Testimonios</p>
        <h2 className="font-['Bebas_Neue'] text-[clamp(36px,5vw,52px)] leading-[.95] tracking-wide text-[#F0EDE6] mb-4">
          RESULTADOS<br />REALES
        </h2>
        <p className="text-[15px] leading-[1.6] text-[#777570] max-w-[440px]">
          Atletas que dejaron de adivinar y empezaron a progresar con datos e IA local.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <MarqueeRow items={row1} />
        <MarqueeRow items={row2} reverse />
      </div>

      {/* Social proof counters */}
      <div ref={proofRef} className="flex gap-10 flex-wrap justify-center mt-14 px-6">
        {proofCounters.map((p) => (
          <div key={p.id} className="text-center">
            <div id={p.id} className="font-['Bebas_Neue'] text-[36px] text-[#C8F135] leading-none">0{p.suffix}</div>
            <div className="text-[12px] text-[#444] uppercase tracking-[1px] mt-[2px]">{p.label}</div>
          </div>
        ))}
        <div className="text-center">
          <div className="font-['Bebas_Neue'] text-[36px] text-[#C8F135] leading-none">100%</div>
          <div className="text-[12px] text-[#444] uppercase tracking-[1px] mt-[2px]">Sin cloud · Local</div>
        </div>
      </div>
    </section>
  );
}