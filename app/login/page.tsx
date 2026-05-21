"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login, saveTokens } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Completa todos los campos");
      return;
    }

    setLoading(true);
    try {
      const tokens = await login({ email, password });
      saveTokens(tokens);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message ?? "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#090909] flex flex-col items-center justify-center px-6">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8 group">
        <span className="w-2 h-2 rounded-full bg-[#C8F135]" />
        <span
          className="text-[20px] tracking-[2px] text-[#F0EDE6]"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          PERFORFIT AI
        </span>
      </Link>

      <div className="w-full max-w-[400px] bg-[#111111] border border-white/[0.08] rounded-2xl p-9">
        <h1
          className="text-[28px] tracking-wide text-[#F0EDE6] mb-1"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          BIENVENIDO
        </h1>
        <p className="text-[13px] text-[#666460] mb-7">
          Ingresa a tu cuenta para continuar
        </p>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-[#FF5C5C]/10 border border-[#FF5C5C]/25 text-[13px] text-[#FF5C5C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-[11px] font-medium text-[#666460] uppercase tracking-[0.5px] mb-[6px]">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              className="w-full px-4 py-3 bg-[#090909] border border-white/[0.08] focus:border-[#C8F135]/30 rounded-lg text-[14px] text-[#F0EDE6] placeholder:text-[#666460] outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#666460] uppercase tracking-[0.5px] mb-[6px]">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-[#090909] border border-white/[0.08] focus:border-[#C8F135]/30 rounded-lg text-[14px] text-[#F0EDE6] placeholder:text-[#666460] outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full py-3 rounded-lg text-[14px] font-semibold bg-[#C8F135] text-[#0a0a0a] disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 hover:-translate-y-px transition-all duration-150"
          >
            {loading ? "Iniciando sesión..." : "Iniciar sesión"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-white/[0.08]" />
          <span className="text-[12px] text-[#666460]">o</span>
          <div className="flex-1 h-px bg-white/[0.08]" />
        </div>

        <p className="text-center text-[13px] text-[#666460]">
          ¿No tienes cuenta?{" "}
          <Link href="/register" className="text-[#C8F135] hover:opacity-80 transition-opacity">
            Regístrate
          </Link>
        </p>
      </div>
    </main>
  );
}