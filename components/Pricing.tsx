"use client";

import { useState } from "react";

type Feature = { text: string; included: boolean };

type Plan = {
  icon: string;
  name: string;
  desc: string;
  monthly: number;
  annual: number;
  annualNote: string;
  features: Feature[];
  cta: string;
  ctaStyle: "primary" | "ghost";
  popular?: boolean;
};

const plans: Plan[] = [
  {
    icon: "🌱",
    name: "Starter",
    desc: "Para empezar y explorar. Ideal si tienes Ollama ya corriendo.",
    monthly: 0,
    annual: 0,
    annualNote: "",
    cta: "Empezar gratis",
    ctaStyle: "ghost",
    features: [
      { text: "Perfil de usuario + JWT", included: true },
      { text: "Registro de entrenos", included: true },
      { text: "50 ejercicios en biblioteca", included: true },
      { text: "Medidas corporales básicas", included: true },
      { text: "IA personalizada (Llama 3.1)", included: false },
      { text: "Planes semanales adaptativos", included: false },
      { text: "Gráficos avanzados", included: false },
      { text: "Acceso API completo", included: false },
    ],
  },
  {
    icon: "⚡",
    name: "Pro",
    desc: "La experiencia completa con IA local. Para atletas serios.",
    monthly: 12,
    annual: 10,
    annualNote: "$120/año · 2 meses gratis",
    cta: "Probar 14 días gratis",
    ctaStyle: "primary",
    popular: true,
    features: [
      { text: "Todo de Starter", included: true },
      { text: "IA local con Llama 3.1", included: true },
      { text: "Planes semanales adaptativos", included: true },
      { text: "Biblioteca completa · 200+ ejercicios", included: true },
      { text: "Gráficos avanzados de progreso", included: true },
      { text: "Análisis de estancamiento", included: true },
      { text: "Acceso API completo + Swagger", included: true },
      { text: "Multi-usuario / equipo", included: false },
    ],
  },
  {
    icon: "🏆",
    name: "Team",
    desc: "Para coaches y boxes. Gestiona múltiples atletas desde un panel.",
    monthly: 39,
    annual: 32,
    annualNote: "$384/año · 2 meses gratis",
    cta: "Contactar",
    ctaStyle: "ghost",
    features: [
      { text: "Todo de Pro", included: true },
      { text: "Panel multi-usuario", included: true },
      { text: "IA por cada atleta", included: true },
      { text: "Dashboard de coach", included: true },
      { text: "Comparativa de progreso", included: true },
      { text: "Exportación de datos CSV", included: true },
      { text: "Soporte prioritario", included: true },
      { text: "Deploy propio (self-hosted)", included: true },
    ],
  },
];

const guarantees = [
  "14 días de prueba gratuita · sin tarjeta",
  "Cancela cuando quieras",
  "Datos exportables siempre",
  "Open source core",
];

export default function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="pricing" className="py-24 px-6 md:px-10 max-w-5xl mx-auto">
      <p className="text-[11px] font-medium tracking-[2px] uppercase text-[#C8F135] mb-3">Planes</p>
      <h2 className="font-['Bebas_Neue'] text-[clamp(36px,5vw,52px)] leading-[.95] tracking-wide text-[#F0EDE6] mb-4">
        ELIGE TU<br />NIVEL
      </h2>
      <p className="text-[15px] leading-[1.6] text-[#777570] max-w-[440px] mb-6">
        Desde proyectos personales hasta equipos de desarrollo. Sin sorpresas, sin vendor lock-in.
      </p>

      {/* Toggle */}
      <div className="flex items-center gap-3 mb-12 flex-wrap">
        <span className={`text-[13px] transition-colors ${!annual ? "text-[#F0EDE6]" : "text-[#777570]"}`}>Mensual</span>
        <button
          onClick={() => setAnnual(!annual)}
          className={`relative w-11 h-6 rounded-full border transition-colors duration-200 ${annual ? "border-[#C8F135]/40 bg-[#1a1a1a]" : "border-white/10 bg-[#1a1a1a]"}`}
        >
          <div
            className={`absolute top-[3px] w-4 h-4 rounded-full transition-all duration-200 ${annual ? "translate-x-[23px] bg-[#C8F135]" : "translate-x-[3px] bg-[#555]"}`}
          />
        </button>
        <span className={`text-[13px] transition-colors ${annual ? "text-[#F0EDE6]" : "text-[#777570]"}`}>Anual</span>
        <span className="text-[10px] tracking-[1px] uppercase text-[#C8F135] border border-[#C8F135]/30 bg-[#C8F135]/[0.07] px-2 py-[2px] rounded">
          Ahorra 20%
        </span>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative flex flex-col rounded-2xl p-7 border transition-transform duration-200 hover:-translate-y-[2px] ${
              plan.popular
                ? "bg-[#C8F135]/[0.04] border-[#C8F135]/40"
                : "bg-[#111] border-white/[0.07]"
            }`}
          >
            {plan.popular && (
              <div className="absolute top-4 right-4 text-[10px] tracking-[1px] uppercase text-[#0a0a0a] bg-[#C8F135] px-[10px] py-[3px] rounded font-semibold">
                Popular
              </div>
            )}
            <div className="text-2xl mb-4">{plan.icon}</div>
            <div className="font-['Bebas_Neue'] text-[22px] tracking-[.5px] text-[#F0EDE6] mb-[6px]">{plan.name}</div>
            <p className="text-[13px] text-[#555] leading-[1.5] mb-5">{plan.desc}</p>

            {/* Price */}
            <div className="mb-6">
              <div className="flex items-start">
                <span className="font-['Bebas_Neue'] text-[20px] text-[#F0EDE6] mt-2">$</span>
                <span className="font-['Bebas_Neue'] text-[48px] leading-none text-[#F0EDE6]">
                  {annual ? plan.annual : plan.monthly}
                </span>
              </div>
              <span className="text-[13px] text-[#555]">
                {plan.monthly === 0 ? "/ mes · para siempre" : "/ mes"}
              </span>
              {plan.annualNote && (
                <div
                  className="text-[12px] text-[#C8F135] mt-1 transition-opacity duration-200"
                  style={{ visibility: annual ? "visible" : "hidden" }}
                >
                  {plan.annualNote}
                </div>
              )}
            </div>

            {/* Features */}
            <ul className="flex flex-col gap-[10px] flex-1 mb-7">
              {plan.features.map((f) => (
                <li key={f.text} className={`flex items-start gap-[10px] text-[13px] leading-[1.5] ${f.included ? "text-[#F0EDE6]" : "text-[#777570]"}`}>
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] flex-shrink-0 mt-[1px] ${
                      f.included ? "bg-[#C8F135]/15 text-[#C8F135]" : "bg-[#1a1a1a] text-[#333]"
                    }`}
                  >
                    {f.included ? "✓" : "✗"}
                  </span>
                  {f.text}
                </li>
              ))}
            </ul>

            <button
              className={`w-full py-[11px] rounded-lg text-[13px] font-semibold transition-all duration-200 ${
                plan.ctaStyle === "primary"
                  ? "bg-[#C8F135] text-[#0a0a0a] hover:opacity-90"
                  : "bg-transparent text-[#F0EDE6] border border-white/[0.12] hover:border-white/25 hover:bg-white/[0.04]"
              }`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>

      {/* Guarantees */}
      <div className="flex gap-8 mt-8 flex-wrap">
        {guarantees.map((g) => (
          <div key={g} className="flex items-center gap-2 text-[13px] text-[#555]">
            <div className="w-[6px] h-[6px] rounded-full bg-[#C8F135] flex-shrink-0" />
            {g}
          </div>
        ))}
      </div>
    </section>
  );
}