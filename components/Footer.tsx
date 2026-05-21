"use client";

import Link from "next/link";

const links = {
  producto: [
    { label: "Características", href: "#features" },
    { label: "Cómo funciona", href: "#how-it-works" },
    { label: "Planes y precios", href: "#pricing" },
    { label: "Changelog", href: "#", badge: "Nuevo" },
    { label: "Roadmap", href: "#" },
    { label: "Dashboard demo", href: "#" },
  ],

  empresa: [
    { label: "Acerca de", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Para coaches", href: "#" },
    { label: "Afiliados", href: "#" },
    { label: "Contacto", href: "#" },
    { label: "Soporte", href: "#" },
  ],
};

const socials = [
  { label: "G", title: "GitHub", href: "#" },
  { label: "𝕏", title: "Twitter/X", href: "#" },
  { label: "💬", title: "Discord", href: "#" },
  { label: "▶", title: "YouTube", href: "#" },
];

const bottomLinks = ["Política de cookies", "Seguridad", "Estado del servicio"];

export default function Footer() {
  return (
    <>
      {/* Top glow line */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-[#C8F135]/30 to-transparent" />

      <footer className="px-6 md:px-10 pt-16 pb-8 max-w-5xl mx-auto">

        {/* Status bar */}
        <div className="inline-flex items-center gap-2 bg-[#0e0e0e] border border-white/[0.05] rounded-lg px-4 py-[10px] mb-12">
          <div className="w-[7px] h-[7px] rounded-full bg-[#C8F135] shadow-[0_0_6px_rgba(200,241,53,0.6)] animate-pulse" />
          <p className="text-[12px] text-[#555]">
            Todos los sistemas operativos ·{" "}
            <span className="text-[#C8F135] font-medium">API v1.4.2</span> · Uptime 99.9%
          </p>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1.8fr_1fr_1fr_1fr] gap-12 mb-14">

          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 group mb-4 w-fit">
              <span className="w-2 h-2 rounded-full bg-[#C8F135] shadow-[0_0_8px_rgba(200,241,53,0.5)] group-hover:scale-110 transition-transform" />
              <span className="font-['Bebas_Neue'] text-[22px] tracking-[2px] text-[#F0EDE6]">PERFORFIT AI</span>
            </Link>
            <p className="text-[13px] text-[#555] leading-[1.7] max-w-[260px] mb-6">
              Entrenamiento inteligente con IA local. Sin cloud, sin límites, sin excusas. Tu progreso, tus datos.
            </p>

            {/* Newsletter */}
            <div className="flex bg-[#111] border border-white/[0.08] rounded-lg overflow-hidden max-w-[280px] focus-within:border-[#C8F135]/40 transition-colors">
              <input
                type="email"
                placeholder="tu@email.com"
                className="flex-1 bg-transparent border-none outline-none px-3 py-[9px] text-[12px] text-[#F0EDE6] placeholder-[#333] font-['Inter']"
              />
              <button className="bg-[#C8F135] text-[#0a0a0a] px-4 py-[9px] text-[11px] font-semibold tracking-[.5px] hover:opacity-85 transition-opacity whitespace-nowrap">
                Suscribirse
              </button>
            </div>

            {/* Socials */}
            <div className="flex gap-2 mt-5">
              {socials.map((s) => (
                <a
                  key={s.title}
                  href={s.href}
                  title={s.title}
                  className="w-8 h-8 rounded-lg bg-[#111] border border-white/[0.07] flex items-center justify-center text-sm hover:border-[#C8F135]/30 hover:bg-[#C8F135]/[0.05] transition-all"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <p className="text-[11px] tracking-[1.5px] uppercase text-[#F0EDE6] font-semibold mb-4">
                {section.charAt(0).toUpperCase() + section.slice(1)}
              </p>
              <ul className="flex flex-col gap-[10px]">
                {items.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-[13px] text-[#555] hover:text-[#F0EDE6] transition-colors flex items-center gap-[6px]"
                    >
                      {link.label}
                      {link.badge && (
                        <span className="text-[9px] tracking-[.8px] uppercase text-[#C8F135] bg-[#C8F135]/[0.1] border border-[#C8F135]/25 rounded px-[6px] py-[1px]">
                          {link.badge}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-white/[0.05] mb-6" />

        {/* Bottom bar */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <p className="text-[12px] text-[#333]">
            © 2026 PerforFit AI · Hecho con 💪 y Python ·{" "}
            <a href="#" className="text-[#444] hover:text-[#777570] transition-colors">Privacidad</a>
            {" · "}
            <a href="#" className="text-[#444] hover:text-[#777570] transition-colors">Términos</a>
          </p>
          <div className="flex gap-5 flex-wrap">
            {bottomLinks.map((l) => (
              <a key={l} href="#" className="text-[12px] text-[#333] hover:text-[#777570] transition-colors">{l}</a>
            ))}
          </div>
          <span className="font-mono text-[11px] text-[#2a2a2a]">v1.4.2-stable</span>
        </div>

      </footer>
    </>
  );
}