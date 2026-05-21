"use client";

import { useEffect, useRef } from "react";

const steps = [
  {
    icon: "📋",
    num: "01",
    badge: "Onboarding",
    title: "CONFIGURA TU PERFIL",
    desc: "Completa tu perfil con tus objetivos, nivel de fitness, equipamiento disponible y medidas corporales iniciales. JWT protege cada dato desde el primer momento.",
    pills: ["Objetivo: Hipertrofia", "Nivel: Intermedio", "4 días/semana", "Gym completo"],
    type: "pills",
  },
  {
    icon: "🏋️",
    num: "02",
    badge: "Entrenamiento",
    title: "REGISTRA TUS SESIONES",
    desc: "Registra cada entreno con series, reps y cargas. La API REST recibe tus datos en tiempo real y los almacena estructurados para que la IA los aprenda.",
    type: "bars",
  },
  {
    icon: "🧠",
    num: "03",
    badge: "IA Local · Ollama",
    title: "LA IA ADAPTA TU PLAN",
    desc: "Llama 3.1 corre en tu propia máquina vía Ollama. Analiza tu historial, detecta estancamientos y regenera tu rutina semanal automáticamente. Sin cloud, sin suscripción.",
    type: "chat",
  },
  {
    icon: "📈",
    num: "04",
    badge: "Dashboard",
    title: "OBSERVA TU EVOLUCIÓN",
    desc: "Visualiza tu progreso con gráficos de medidas corporales, curvas de fuerza y tendencias semana a semana. Todo en el dashboard Next.js conectado a tu API DRF.",
    pills: ["−3.2kg grasa", "+1.8kg músculo", "+12% fuerza", "8 semanas"],
    type: "pills",
  },
];

const bars = [
  { label: "Press Banca", w: 78 },
  { label: "Sentadilla", w: 91 },
  { label: "Peso muerto", w: 64 },
  { label: "Press Militar", w: 55 },
];

const chatMessages = [
  { role: "ai", text: "Detecté que tu press banca lleva 3 semanas estancado. Te recomiendo cambiar a press inclinado mancuernas esta semana y reducir el volumen en un 20%." },
  { role: "user", text: "¿Y mis piernas?" },
  { role: "ai", text: "Tu sentadilla progresa bien. Añadiremos leg press para más volumen de cuádriceps y mantendré el peso actual 2 semanas más." },
];

export default function HowItWorks() {
  const stepsRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stepEls = stepsRef.current?.querySelectorAll<HTMLElement>(".step-item");
    if (!stepEls) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = parseInt((entry.target as HTMLElement).dataset.delay ?? "0");
            setTimeout(() => entry.target.classList.add("opacity-100", "translate-y-0"), delay);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    stepEls.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          barsRef.current?.querySelectorAll<HTMLElement>(".bar-inner").forEach((b) => {
            b.style.width = (b.dataset.w ?? "0") + "%";
          });
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (barsRef.current) obs.observe(barsRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="py-24 px-6 md:px-10 max-w-5xl mx-auto">
      <p className="text-[11px] font-medium tracking-[2px] uppercase text-[#C8F135] mb-3">Cómo Funciona</p>
      <h2 className="font-['Bebas_Neue'] text-[clamp(36px,5vw,52px)] leading-[.95] tracking-wide text-[#F0EDE6] mb-4">
        SIMPLE.<br />PODEROSO.
      </h2>
      <p className="text-[15px] leading-[1.6] text-[#777570] max-w-[440px] mb-16">
        Tres pasos para transformar tu entrenamiento con inteligencia artificial que corre 100% en tu máquina.
      </p>

      <div ref={stepsRef} className="flex flex-col relative">
        {/* Timeline line */}
        <div className="absolute left-[22px] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#C8F135]/30 to-transparent" />

        {steps.map((step, i) => (
          <div
            key={step.num}
            className="step-item flex gap-8 pb-12 opacity-0 translate-y-5 transition-all duration-500"
            data-delay={i * 100}
          >
            {/* Left */}
            <div className="flex flex-col items-center flex-shrink-0">
              <div className="w-11 h-11 rounded-full border border-[#C8F135]/30 bg-[#111] flex items-center justify-center text-lg relative z-10 hover:border-[#C8F135]/80 hover:bg-[#C8F135]/[0.08] hover:shadow-[0_0_16px_rgba(200,241,53,0.2)] transition-all duration-300 cursor-default">
                {step.icon}
              </div>
              <span className="font-['Bebas_Neue'] text-[11px] text-[#333] mt-2 tracking-[1px]">{step.num}</span>
            </div>

            {/* Content */}
            <div className="pt-2 flex-1">
              <span className="inline-block text-[10px] tracking-[1px] uppercase text-[#C8F135] border border-[#C8F135]/30 bg-[#C8F135]/[0.07] px-2 py-[2px] rounded mb-3">
                {step.badge}
              </span>
              <h3 className="font-['Bebas_Neue'] text-[28px] tracking-[.5px] text-[#F0EDE6] mb-2">{step.title}</h3>
              <p className="text-[14px] text-[#777570] leading-[1.7] max-w-[520px]">{step.desc}</p>

              {/* Pills */}
              {step.type === "pills" && step.pills && (
                <div className="mt-5 bg-[#111] border border-white/[0.06] rounded-xl p-4 flex flex-wrap gap-2">
                  {step.pills.map((pill) => (
                    <span key={pill} className="flex items-center gap-[6px] text-[12px] text-[#C8F135] bg-[#C8F135]/[0.08] border border-[#C8F135]/20 rounded-md px-3 py-1">
                      <span className="w-[5px] h-[5px] rounded-full bg-[#C8F135] block" />
                      {pill}
                    </span>
                  ))}
                </div>
              )}

              {/* Progress bars */}
              {step.type === "bars" && (
                <div ref={barsRef} className="mt-5 flex flex-col gap-[10px] max-w-[360px]">
                  {bars.map((b) => (
                    <div key={b.label} className="flex items-center gap-3">
                      <span className="text-[12px] text-[#555] w-20 flex-shrink-0">{b.label}</span>
                      <div className="flex-1 h-1 bg-[#1a1a1a] rounded-sm overflow-hidden">
                        <div
                          className="bar-inner h-full bg-[#C8F135] rounded-sm transition-all duration-[1200ms] ease-out"
                          data-w={b.w}
                          style={{ width: 0 }}
                        />
                      </div>
                      <span className="text-[12px] text-[#C8F135] w-8 text-right flex-shrink-0">{b.w}%</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Chat mock */}
              {step.type === "chat" && (
                <div className="mt-5 bg-[#0e0e0e] border border-white/[0.06] rounded-xl p-4 max-w-[480px]">
                  <div className="text-[10px] tracking-[1px] uppercase text-[#444] mb-3">Llama 3.1 · Local</div>
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`mb-2 max-w-[85%] px-3 py-[10px] text-[13px] leading-[1.5] rounded-xl ${
                        msg.role === "ai"
                          ? "bg-[#C8F135]/[0.08] border border-[#C8F135]/15 text-[#C8F135] rounded-tl-sm"
                          : "ml-auto bg-[#1a1a1a] text-[#777570] rounded-tr-sm"
                      }`}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 mt-4 flex-wrap">
        <a href="/register" className="px-6 py-[10px] rounded-lg bg-[#C8F135] text-[#0a0a0a] text-[13px] font-semibold hover:opacity-90 transition-opacity">
          Empezar gratis
        </a>
      </div>
    </section>
  );
}