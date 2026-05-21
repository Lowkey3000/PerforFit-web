"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CTA() {
  const [email, setEmail] = useState("");
  const router = useRouter();

  const handleSubmit = () => {
    if (!email) return;
    router.push(`/register?email=${encodeURIComponent(email)}`);
  };

  return (
    <section className="px-6 pb-24">
      <div className="relative max-w-3xl mx-auto bg-[#111111] border border-white/[0.07] rounded-2xl px-8 py-16 text-center overflow-hidden">
        {/* Glow */}
        <div
          className="absolute pointer-events-none"
          style={{
            width: 400,
            height: 400,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(200,241,53,0.07) 0%, transparent 70%)",
            bottom: -150,
            right: -100,
          }}
        />

        <h2
          className="relative text-[clamp(38px,5vw,58px)] leading-[0.95] tracking-wide text-[#F0EDE6] mb-4"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          LISTO PARA
          <br />
          TRANSFORMARTE
        </h2>
        <p className="relative text-[#777570] text-[15px] leading-[1.6] max-w-sm mx-auto mb-10">
          Crea tu cuenta y recibe tu primer plan de entrenamiento generado por
          IA en minutos.
        </p>

        {/* Input row */}
        <div className="relative flex gap-2 max-w-[380px] mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="tu@email.com"
            className="flex-1 px-4 py-3 rounded-lg bg-[#090909] border border-white/[0.07] focus:border-[#C8F135]/35 text-[#F0EDE6] placeholder:text-[#777570] text-[14px] outline-none transition-colors duration-200"
          />
          <button
            onClick={handleSubmit}
            className="px-5 py-3 rounded-lg text-[14px] font-semibold bg-[#C8F135] text-[#0a0a0a] whitespace-nowrap hover:opacity-90 hover:-translate-y-px transition-all duration-150"
          >
            Comenzar →
          </button>
        </div>

        <p className="relative mt-4 text-[12px] text-[#777570]">
          Sin tarjeta de crédito · IA 100% local · Cancela cuando quieras
        </p>
      </div>
    </section>
  );
}