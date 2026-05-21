"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register } from "@/lib/auth";

const FITNESS_LEVELS = [
  { value: "beginner", label: "Principiante" },
  { value: "intermediate", label: "Intermedio" },
  { value: "advanced", label: "Avanzado" },
] as const;

function getStrength(pass: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pass.length >= 8) score++;
  if (/[A-Z]/.test(pass)) score++;
  if (/[0-9]/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;

  const map = [
    { label: "", color: "transparent" },
    { label: "Débil", color: "#FF5C5C" },
    { label: "Regular", color: "#FF9500" },
    { label: "Fuerte", color: "#C8F135" },
    { label: "Muy fuerte", color: "#C8F135" },
  ];
  return { score, ...map[score] };
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    fitness_level: "" as "" | "beginner" | "intermediate" | "advanced",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = getStrength(form.password);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.first_name || !form.email || !form.password || !form.fitness_level) {
      setError("Completa todos los campos");
      return;
    }
    if (form.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setLoading(true);
    try {
      await register({
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        last_name: form.last_name,
        fitness_level: form.fitness_level || undefined,
      });
      router.push("/login?registered=true");
    } catch (err: any) {
      setError(err.message ?? "Error al crear la cuenta");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 bg-[#090909] border border-white/[0.08] focus:border-[#C8F135]/30 rounded-lg text-[14px] text-[#F0EDE6] placeholder:text-[#666460] outline-none transition-colors";
  const labelClass =
    "block text-[11px] font-medium text-[#666460] uppercase tracking-[0.5px] mb-[6px]";

  return (
    <main className="min-h-screen bg-[#090909] flex flex-col items-center justify-center px-6 py-12">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8">
        <span className="w-2 h-2 rounded-full bg-[#C8F135]" />
        <span
          className="text-[20px] tracking-[2px] text-[#F0EDE6]"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          PERFORFIT AI
        </span>
      </Link>

      <div className="w-full max-w-[420px] bg-[#111111] border border-white/[0.08] rounded-2xl p-9">
        <h1
          className="text-[28px] tracking-wide text-[#F0EDE6] mb-1"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          COMIENZA HOY
        </h1>
        <p className="text-[13px] text-[#666460] mb-7">
          Crea tu cuenta y recibe tu plan personalizado de IA
        </p>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-[#FF5C5C]/10 border border-[#FF5C5C]/25 text-[13px] text-[#FF5C5C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Nombre y Apellido */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Nombre</label>
              <input
                type="text"
                value={form.first_name}
                onChange={set("first_name")}
                placeholder="Juan"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Apellido</label>
              <input
                type="text"
                value={form.last_name}
                onChange={set("last_name")}
                placeholder="Pérez"
                className={inputClass}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="tu@email.com"
              className={inputClass}
            />
          </div>

          {/* Password + strength */}
          <div>
            <label className={labelClass}>Contraseña</label>
            <input
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder="Mín. 8 caracteres"
              className={inputClass}
            />
            {form.password && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="flex-1 h-[3px] rounded-full transition-all duration-300"
                      style={{
                        background: i <= strength.score ? strength.color : "rgba(255,255,255,0.08)",
                      }}
                    />
                  ))}
                </div>
                <p className="text-[11px] mt-1" style={{ color: strength.color }}>
                  {strength.label}
                </p>
              </div>
            )}
          </div>

          {/* Nivel fitness */}
          <div>
            <label className={labelClass}>Nivel fitness</label>
            <select
              value={form.fitness_level}
              onChange={set("fitness_level")}
              className="w-full px-4 py-3 bg-[#090909] border border-white/[0.08] focus:border-[#C8F135]/30 rounded-lg text-[14px] text-[#F0EDE6] outline-none transition-colors appearance-none cursor-pointer"
            >
              <option value="">Selecciona tu nivel</option>
              {FITNESS_LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full py-3 rounded-lg text-[14px] font-semibold bg-[#C8F135] text-[#0a0a0a] disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 hover:-translate-y-px transition-all duration-150"
          >
            {loading ? "Creando cuenta..." : "Crear cuenta gratis"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-white/[0.08]" />
          <span className="text-[12px] text-[#666460]">o</span>
          <div className="flex-1 h-px bg-white/[0.08]" />
        </div>

        <p className="text-center text-[13px] text-[#666460]">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="text-[#C8F135] hover:opacity-80 transition-opacity">
            Inicia sesión
          </Link>
        </p>
      </div>
    </main>
  );
}