"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { label: "Características", href: "#features" },
  { label: "Cómo funciona", href: "#how-it-works" },
  { label: "Planes", href: "#pricing" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 h-14 bg-[#090909]/85 backdrop-blur-md border-b border-white/[0.07]">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 group">
        <span className="w-2 h-2 rounded-full bg-[#C8F135] shadow-[0_0_8px_#C8F135] group-hover:scale-110 transition-transform" />
        <span
          className="text-[22px] tracking-[2px] text-[#F0EDE6] font-black"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          PERFORFIT AI
        </span>
      </Link>

      {/* Links */}
      <div className="hidden md:flex items-center gap-6">
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="text-[13px] text-[#777570] hover:text-[#F0EDE6] transition-colors duration-200"
          >
            {link.label}
          </a>
        ))}

        <Link
          href="/login"
          className="px-4 py-[7px] rounded-md text-[13px] font-semibold bg-transparent text-[#F0EDE6] border border-white/[0.12] hover:border-white/25 hover:bg-white/[0.04] transition-all duration-200"
        >
          Iniciar sesión
        </Link>

        <Link
          href="/register"
          className="px-4 py-[7px] rounded-md text-[13px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity duration-200"
        >
          Empezar gratis
        </Link>
      </div>
    </nav>
  );
}