"use client";

import { useEffect, useRef, Fragment } from "react";

const archCols = [
  {
    label: "Frontend",
    items: [
      { icon: "⚛️", name: "Next.js 14", sub: "App Router · RSC", featured: false },
      { icon: "🎨", name: "Tailwind CSS", sub: "UI & animaciones", featured: false },
      { icon: "📊", name: "Recharts", sub: "Gráficos progreso", featured: false },
    ],
  },
  {
    label: "Backend",
    items: [
      { icon: "🐍", name: "Django 5 + DRF", sub: "API REST principal", featured: true, tag: "Core" },
      { icon: "🔐", name: "JWT Auth", sub: "SimpleJWT tokens", featured: false },
      { icon: "📄", name: "Swagger / OpenAPI", sub: "Docs automáticas", featured: false },
    ],
  },
  {
    label: "IA & Datos",
    items: [
      { icon: "🧠", name: "Ollama + Llama 3.1", sub: "100% local · sin cloud", featured: true, tag: "Local" },
      { icon: "🐘", name: "PostgreSQL", sub: "Base de datos principal", featured: false },
      { icon: "🔴", name: "Redis", sub: "Cache & colas", featured: false },
    ],
  },
];

const flow = [
  { node: "Usuario", sub: "Registra entreno" },
  { node: "Next.js", sub: "Dashboard" },
  { node: "DRF API", sub: "Valida + guarda" },
  { node: "PostgreSQL", sub: "Historial completo" },
  { node: "Ollama", sub: "Llama 3.1 local" },
  { node: "Plan IA", sub: "Semana adaptada" },
];

const techs = [
  { icon: "🐍", name: "Django 5", role: "Framework web Python", ver: "v5.0" },
  { icon: "🔌", name: "DRF", role: "REST API framework", ver: "v3.15" },
  { icon: "⚛️", name: "Next.js 14", role: "Frontend React SSR", ver: "v14.2" },
  { icon: "🎨", name: "Tailwind CSS", role: "Utility-first CSS", ver: "v3.4" },
  { icon: "🧠", name: "Ollama", role: "Runtime LLM local", ver: "v0.3" },
  { icon: "🦙", name: "Llama 3.1", role: "Modelo IA 8B params", ver: "8B" },
  { icon: "🐘", name: "PostgreSQL", role: "Base de datos relacional", ver: "v16" },
  { icon: "🔴", name: "Redis", role: "Cache y colas de tareas", ver: "v7.2" },
  { icon: "🔐", name: "SimpleJWT", role: "Autenticación con tokens", ver: "v5.3" },
  { icon: "📄", name: "drf-spectacular", role: "Swagger / OpenAPI", ver: "v0.27" },
  { icon: "🐳", name: "Docker", role: "Contenedorización", ver: "v25" },
  { icon: "📊", name: "Recharts", role: "Gráficos interactivos", ver: "v2.12" },
];

export default function TechStack() {
  const termRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const termStarted = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !termStarted.current) {
          termStarted.current = true;
          termLines.forEach(({ delay, text, type }) => {
            setTimeout(() => {
              const el = termRef.current;
              if (!el) return;
              const line = document.createElement("div");
              line.className = getLineClass(type);
              line.textContent = text;
              el.appendChild(line);
              el.scrollTop = el.scrollHeight;
            }, delay);
          });
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (termRef.current) obs.observe(termRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          gridRef.current?.querySelectorAll<HTMLElement>(".tech-card").forEach((c, i) => {
            setTimeout(() => {
              c.style.opacity = "1";
              c.style.transform = "translateY(0)";
            }, i * 40);
          });
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (gridRef.current) obs.observe(gridRef.current);
    return () => obs.disconnect();
  }, []);

  function getLineClass(type: string) {
    const base = "font-mono text-[12px] leading-[1.9] ";
    switch (type) {
      case "comment": return base + "text-[#444]";
      case "cmd": return base + "text-[#c8c8c8]";
      case "ok": return base + "text-[#C8F135]";
      case "progress": return base + "text-[#64b5f6]";
      case "success": return base + "text-[#C8F135] font-medium";
      default: return base + "text-[#666]";
    }
  }

  return (
    <section id="tech-stack" className="py-24 px-6 md:px-10 max-w-5xl mx-auto">
      <p className="text-[11px] font-medium tracking-[2px] uppercase text-[#C8F135] mb-3">Stack Tecnológico</p>
      <h2 className="font-['Bebas_Neue'] text-[clamp(36px,5vw,52px)] leading-[.95] tracking-wide text-[#F0EDE6] mb-4">
        CONSTRUIDO<br />CON LO MEJOR
      </h2>
      <p className="text-[15px] leading-[1.6] text-[#777570] max-w-[480px] mb-14">
        Arquitectura moderna, desacoplada y 100% auto-hosteable. Cada pieza elegida por una razón concreta.
      </p>

      {/* Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_40px_1fr_40px_1fr] gap-0 items-center mb-14">
        {archCols.map((col, ci) => (
          <Fragment key={col.label}>
            <div className="flex flex-col gap-2">
              <div className="text-[10px] tracking-[1.5px] uppercase text-[#444] text-center mb-1">{col.label}</div>
              {col.items.map((item) => (
                <div
                  key={item.name}
                  className={`flex items-center gap-[10px] px-4 py-[14px] rounded-xl border transition-all hover:border-[#C8F135]/20 cursor-default group ${
                    item.featured
                      ? "bg-[#C8F135]/[0.04] border-[#C8F135]/30"
                      : "bg-[#111] border-white/[0.07] hover:bg-[#161616]"
                  }`}
                >
                  <span className="text-xl flex-shrink-0">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-[#F0EDE6] truncate">{item.name}</div>
                    <div className="text-[11px] text-[#555] mt-[1px]">{item.sub}</div>
                  </div>
                  {(item as any).tag && (
                    <span className="text-[9px] tracking-[.8px] uppercase text-[#C8F135] bg-[#C8F135]/[0.08] border border-[#C8F135]/20 rounded px-[6px] py-[1px] flex-shrink-0">
                      {(item as any).tag}
                    </span>
                  )}
                </div>
              ))}
            </div>
            {ci < archCols.length - 1 && (
              <div className="hidden md:flex items-center justify-center text-[#333] text-lg pb-2">→</div>
            )}
          </Fragment>
        ))}
      </div>

      {/* Data flow */}
      <p className="text-[11px] tracking-[2px] uppercase text-[#444] mb-4">Flujo de datos</p>
      <div className="bg-[#0e0e0e] border border-white/[0.05] rounded-xl px-6 py-5 flex items-center gap-0 overflow-x-auto mb-14">
        {flow.map((f, i) => (
          <div key={f.node} className="flex items-center">
            <div className="flex flex-col items-center flex-shrink-0">
              <div className="text-[10px] tracking-[.5px] uppercase text-[#C8F135] bg-[#C8F135]/[0.08] border border-[#C8F135]/20 rounded-md px-3 py-[6px] whitespace-nowrap">
                {f.node}
              </div>
              <div className="text-[10px] text-[#333] mt-[5px] whitespace-nowrap">{f.sub}</div>
            </div>
            {i < flow.length - 1 && (
              <div className="text-[#333] px-2 pb-4 flex-shrink-0 text-[14px]">→</div>
            )}
          </div>
        ))}
      </div>
      {/* Tech grid */}
      <div ref={gridRef} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-[10px]">
        {techs.map((t, i) => (
          <div
            key={t.name}
            className="tech-card bg-[#0e0e0e] border border-white/[0.05] rounded-xl p-4 hover:border-[#C8F135]/20 hover:-translate-y-px transition-all duration-300 cursor-default"
            style={{ opacity: 0, transform: "translateY(12px)", transition: `opacity .4s ${i * 40}ms, transform .4s ${i * 40}ms, border-color .25s` }}
          >
            <div className="text-[22px] mb-[10px]">{t.icon}</div>
            <div className="text-[13px] font-semibold text-[#F0EDE6] mb-[3px]">{t.name}</div>
            <div className="text-[11px] text-[#555] leading-[1.4]">{t.role}</div>
            <div className="mt-2 font-mono text-[10px] text-[#444] bg-[#111] border border-white/[0.05] rounded px-[6px] py-[1px] inline-block">
              {t.ver}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}