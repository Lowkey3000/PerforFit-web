"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearTokens } from "@/lib/auth";
import { useRouter } from "next/navigation";

const NAV = [
  { label: "Dashboard", href: "/dashboard", icon: "ti-layout-dashboard" },
  { label: "IA Coach", href: "/dashboard/ai", icon: "ti-brain" },
  { label: "Rutinas", href: "/dashboard/routines", icon: "ti-barbell" },
  { label: "Sesiones", href: "/dashboard/sessions", icon: "ti-player-play" },
];

const NAV2 = [
  { label: "Medidas", href: "/dashboard/measurements", icon: "ti-chart-line" },
  { label: "Historial", href: "/dashboard/history", icon: "ti-history" },
];

interface Props {
  userName: string;
  fitnessLevel: string;
}

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Principiante",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

export default function Sidebar({ userName, fitnessLevel }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    clearTokens();
    router.push("/login");
  };

  const linkClass = (href: string) =>
    `flex items-center gap-[10px] px-3 py-[9px] rounded-lg text-[13px] transition-all duration-150 cursor-pointer
     ${
       pathname === href
         ? "bg-[#C8F135]/10 text-[#C8F135] border border-[#C8F135]/28"
         : "text-[#666460] hover:bg-[#161616] hover:text-[#F0EDE6]"
     }`;

  return (
    <aside className="w-[220px] flex-shrink-0 bg-[#0f0f0f] border-r border-white/[0.07] flex flex-col py-5">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 pb-6">
        <span className="w-[7px] h-[7px] rounded-full bg-[#C8F135]" />
        <span
          className="text-[17px] tracking-[2px] text-[#F0EDE6]"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          PERFORFIT AI
        </span>
      </div>

      {/* Nav principal */}
      <div className="px-3 mb-1">
        <p className="text-[10px] font-medium tracking-[1.5px] uppercase text-[#666460] px-2 mb-2">
          Principal
        </p>
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={linkClass(item.href)}>
            <i className={`ti ${item.icon}`} style={{ fontSize: 16 }} aria-hidden />
            {item.label}
          </Link>
        ))}
      </div>

      {/* Nav progreso */}
      <div className="px-3 mt-4">
        <p className="text-[10px] font-medium tracking-[1.5px] uppercase text-[#666460] px-2 mb-2">
          Progreso
        </p>
        {NAV2.map((item) => (
          <Link key={item.href} href={item.href} className={linkClass(item.href)}>
            <i className={`ti ${item.icon}`} style={{ fontSize: 16 }} aria-hidden />
            {item.label}
          </Link>
        ))}
      </div>

      {/* User */}
      <div className="mt-auto px-3 pt-4 border-t border-white/[0.07]">
        <div className="flex items-center gap-[10px] px-3 py-2 rounded-lg hover:bg-[#161616] cursor-pointer transition-colors">
          <div className="w-[30px] h-[30px] rounded-full bg-[#C8F135]/10 border border-[#C8F135]/28 flex items-center justify-center text-[11px] font-semibold text-[#C8F135] flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[#F0EDE6] truncate">{userName}</div>
            <div className="text-[11px] text-[#666460]">{LEVEL_LABEL[fitnessLevel] ?? fitnessLevel}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-[10px] px-3 py-2 rounded-lg text-[13px] text-[#666460] hover:text-[#FF5C5C] hover:bg-[#FF5C5C]/5 transition-all mt-1"
        >
          <i className="ti ti-logout" style={{ fontSize: 16 }} aria-hidden />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}