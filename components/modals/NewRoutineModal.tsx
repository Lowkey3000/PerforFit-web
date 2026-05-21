"use client";

import { useState } from "react";
import { api } from "@/lib/api";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function NewRoutineModal({ open, onClose, onSuccess }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("El nombre es obligatorio"); return; }
    setLoading(true);
    setError("");
    try {
      await api.createRoutine({ name: name.trim(), description: description.trim() || undefined });
      setName(""); setDescription("");
      onSuccess();
      onClose();
    } catch {
      setError("Error al crear la rutina");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[#0f0f0f] border border-white/[0.1] rounded-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[16px] font-medium text-[#F0EDE6]">Nueva rutina</h2>
          <button onClick={onClose} className="text-[#666460] hover:text-[#F0EDE6] transition-colors">
            <i className="ti ti-x" style={{ fontSize: 18 }} aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">Nombre *</label>
            <input
              value={name}
              onChange={(e) => { setName(e.target.value); setError(""); }}
              placeholder="Ej: Push / Pull / Legs"
              autoFocus
              maxLength={80}
              className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
            />
          </div>
          <div>
            <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">Descripción</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opcional"
              rows={3}
              maxLength={300}
              className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors resize-none"
            />
          </div>

          {error && <p className="text-[12px] text-[#FF5C5C]">{error}</p>}

          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-[9px] rounded-lg text-[13px] text-[#666460] bg-[#161616] border border-white/[0.07] hover:text-[#F0EDE6] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-[9px] rounded-lg text-[13px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? "Creando..." : "Crear rutina"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}