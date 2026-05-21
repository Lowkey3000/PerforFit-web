"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let W = 0, H = 0;
    let animId: number;
    let mx = 0, my = 0;

    type Pt = { x: number; y: number; vx: number; vy: number; r: number; a: number; green: boolean };
    let pts: Pt[] = [];

    function resize() {
      W = canvas!.width = window.innerWidth;
      H = canvas!.height = window.innerHeight;
    }

    function randPt(): Pt {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.3,
        a: Math.random(),
        green: Math.random() > 0.75,
      };
    }

    resize();
    for (let i = 0; i < 90; i++) pts.push(randPt());

    const onResize = () => resize();
    const onMouse = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouse);

    function draw() {
      ctx.clearRect(0, 0, W, H);
      pts.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.green
          ? `rgba(200,241,53,${p.a * 0.6})`
          : `rgba(255,255,255,${p.a * 0.12})`;
        ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(200,241,53,${(1 - d / 100) * 0.06})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      const g = ctx.createRadialGradient(mx, my, 0, mx, my, 280);
      g.addColorStop(0, "rgba(200,241,53,0.04)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouse);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setTimeout(() => {
            animateCounter("c-peso", 78, "kg", 1000);
            animateCounter("c-fuerza", 342, "kg", 1200);
            animateCounter("c-racha", 21, "", 900);
            document.querySelectorAll<HTMLElement>(".bar-fill").forEach((b) => {
              b.style.height = (b.dataset.h ?? "0") + "%";
            });
          }, 400);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    const el = document.getElementById("preview-body");
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full z-0 pointer-events-none"
      />

      <section className="relative z-10 min-h-screen flex flex-col justify-center px-6 md:px-10 max-w-5xl mx-auto pt-28 pb-20">

        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[2px] uppercase text-[#C8F135] bg-[#C8F135]/[0.07] border border-[#C8F135]/20 rounded-full px-4 py-[5px] mb-7 w-fit animate-fadeUp opacity-0" style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}>
          <span className="w-[6px] h-[6px] rounded-full bg-[#C8F135] animate-pulse" />
          IA local · Sin cloud · Open source
        </div>

        {/* Headline */}
        <h1 className="font-['Bebas_Neue'] text-[clamp(64px,10vw,110px)] leading-[.9] tracking-wide text-[#F0EDE6] mb-3">
          <span className="block animate-fadeUp opacity-0" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>ENTRENA</span>
          <span className="block animate-fadeUp opacity-0" style={{ animationDelay: "0.35s", animationFillMode: "forwards" }}>MÁS DURO.</span>
          <span className="block animate-fadeUp opacity-0" style={{ animationDelay: "0.5s", animationFillMode: "forwards", WebkitTextStroke: "1.5px rgba(200,241,53,0.5)", color: "transparent" }}>
            PROGRESA CON{" "}
            <span style={{ WebkitTextStroke: "0", color: "#C8F135" }}>IA.</span>
          </span>
        </h1>

        {/* Sub */}
        <p className="text-[17px] leading-[1.65] text-[#666] max-w-[480px] mb-10 animate-fadeUp opacity-0" style={{ animationDelay: "0.65s", animationFillMode: "forwards" }}>
          PerforFit conecta tu gym con{" "}
          <span className="text-[#999]">Llama 3.1 corriendo en tu propia máquina.</span>{" "}
          Planes adaptativos cada semana. Tus datos, tu privacidad, tu progreso.
        </p>

        {/* CTAs */}
        <div className="flex items-center gap-3 flex-wrap animate-fadeUp opacity-0" style={{ animationDelay: "0.8s", animationFillMode: "forwards" }}>
          <Link href="/register" className="inline-flex items-center gap-2 px-7 py-3 rounded-[10px] bg-[#C8F135] text-[#0a0a0a] text-[14px] font-semibold hover:opacity-90 transition-all hover:-translate-y-px">
            Empezar gratis
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </Link>
          <a href="#how-it-works" className="inline-flex items-center gap-2 px-6 py-3 rounded-[10px] bg-transparent text-[#F0EDE6] text-[14px] font-medium border border-white/[0.12] hover:border-white/25 hover:bg-white/[0.04] transition-all hover:-translate-y-px">
            Ver cómo funciona
          </a>
          <div className="w-1 h-1 rounded-full bg-[#2a2a2a]" />
        </div>

        {/* Social proof */}
        <div className="flex items-center gap-3 mt-10 animate-fadeUp opacity-0" style={{ animationDelay: "1s", animationFillMode: "forwards" }}>
          <div className="flex">
            {[
              { init: "MR", bg: "#1a2e0a", fg: "#C8F135" },
              { init: "SL", bg: "#0a1a2e", fg: "#64b5f6" },
              { init: "DM", bg: "#2e1a0a", fg: "#ffb74d" },
              { init: "VK", bg: "#1a0a2e", fg: "#9575cd" },
            ].map((av, i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full border-2 border-[#090909] flex items-center justify-center text-[10px] font-semibold"
                style={{ background: av.bg, color: av.fg, marginLeft: i === 0 ? 0 : -8 }}
              >
                {av.init}
              </div>
            ))}
          </div>
          <p className="text-[13px] text-[#555]">
            Más de <span className="text-[#C8F135] font-medium">1,200 atletas</span> ya entrenan con IA local
          </p>
        </div>

        {/* Dashboard preview */}
        <div className="mt-14 animate-fadeScale opacity-0" style={{ animationDelay: "1.1s", animationFillMode: "forwards" }}>
          <div className="relative">
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[60%] h-20 rounded-full blur-[40px] bg-[#C8F135]/[0.12] pointer-events-none" />
            {/* Browser bar */}
            <div className="bg-[#111] border border-white/[0.07] rounded-t-2xl border-b-0 px-4 py-[10px] flex items-center gap-[6px]">
              <div className="w-[10px] h-[10px] rounded-full bg-[#ff5f57]" />
              <div className="w-[10px] h-[10px] rounded-full bg-[#febc2e]" />
              <div className="w-[10px] h-[10px] rounded-full bg-[#28c840]" />
              <div className="flex-1 mx-3 bg-[#0e0e0e] border border-white/[0.05] rounded-md py-1 px-3 text-[11px] text-[#333] text-center font-mono">
                Hecho para tu progreso, ocupando tecnología
              </div>
            </div>
            {/* Body */}
            <div id="preview-body" className="bg-[#0e0e0e] border border-white/[0.07] border-t-0 rounded-b-2xl p-5 grid grid-cols-3 gap-3">
              {/* Metric cards */}
              {[
                { id: "c-peso", label: "Peso corporal", sub: "↓ 3.2kg este mes", green: true },
                { id: "c-fuerza", label: "Fuerza total", sub: "↑ 14% vs inicio", green: false },
                { id: "c-racha", label: "Racha actual", sub: "días entrenando", green: true },
              ].map((card) => (
                <div key={card.id} className="bg-[#111] border border-white/[0.06] rounded-xl p-[14px]">
                  <div className="text-[10px] tracking-[.8px] uppercase text-[#444] mb-[6px]">{card.label}</div>
                  <div id={card.id} className={`font-['Bebas_Neue'] text-[28px] leading-none ${card.green ? "text-[#C8F135]" : "text-[#F0EDE6]"}`}>—</div>
                  <div className="text-[11px] text-[#3a3a3a] mt-1">{card.sub}</div>
                </div>
              ))}
              {/* Bar chart */}
              <div className="col-span-3 bg-[#111] border border-white/[0.06] rounded-xl p-[14px]">
                <div className="text-[10px] tracking-[.8px] uppercase text-[#444] mb-3">Progreso semanal · Press banca (kg)</div>
                <div className="flex items-end gap-[6px] h-14">
                  {[38,45,42,55,50,65,72,68,78,85,82,94].map((h, i) => (
                    <div key={i} className={`flex-1 rounded-t-[3px] relative overflow-hidden ${i === 6 || i === 11 ? "bg-[#1a1a1a]" : "bg-[#1a1a1a]"}`}>
                      <div
                        className="bar-fill absolute bottom-0 left-0 right-0 rounded-t-[3px] transition-all duration-[1200ms] ease-out"
                        data-h={h}
                        style={{
                          height: 0,
                          background: i === 6 || i === 11 ? "rgba(200,241,53,0.3)" : "#C8F135",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              {/* AI chip */}
              <div className="col-span-3 bg-[#C8F135]/[0.05] border border-[#C8F135]/[0.15] rounded-xl p-3 flex items-center gap-[10px]">
                <div className="w-[7px] h-[7px] rounded-full bg-[#C8F135] flex-shrink-0 animate-pulse" />
                <p className="text-[12px] text-[#777570] leading-[1.4]">
                  <span className="text-[#C8F135]">Llama 3.1 · Plan actualizado:</span> Tu bench press subió 12kg este mes. Esta semana añado press inclinado mancuernas para atacar el pectoral superior y consolidar la ganancia.
                </p>
              </div>
            </div>
          </div>
        </div>

      </section>
    </>
  );
}

function animateCounter(id: string, target: number, suffix: string, dur: number) {
  const el = document.getElementById(id);
  if (!el) return;
  let start: number | null = null;
  function step(ts: number) {
    if (!start) start = ts;
    const p = Math.min((ts - start) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el!.textContent = Math.round(ease * target) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}