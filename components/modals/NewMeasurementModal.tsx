"use client";

import { useState } from "react";
import { api } from "@/lib/api";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function NewMeasurementModal({ open, onClose, onSuccess }: Props) {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) { setError("El peso es obligatorio"); return; }
    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) { setError("Peso inválido"); return; }
    setLoading(true);
    setError("");
    try {
      await api.createMeasurement({
        weight_kg: w,
        height_cm: height ? parseFloat(height) : undefined,
        body_fat_percentage: bodyFat ? parseFloat(bodyFat) : undefined,
      });
      setWeight(""); setHeight(""); setBodyFat("");
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message ?? "Error al guardar la medida");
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
          <h2 className="text-[16px] font-medium text-[#F0EDE6]">Registrar medida</h2>
          <button onClick={onClose} className="text-[#666460] hover:text-[#F0EDE6] transition-colors">
            <i className="ti ti-x" style={{ fontSize: 18 }} aria-hidden />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {[
            { label: "Peso (kg) *", value: weight, set: setWeight, placeholder: "Ej: 75.5" },
            { label: "Talla (cm)", value: height, set: setHeight, placeholder: "Ej: 175" },
            { label: "Grasa corporal (%)", value: bodyFat, set: setBodyFat, placeholder: "Ej: 18.5" },
          ].map(({ label, value, set, placeholder }) => (
            <div key={label}>
              <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">{label}</label>
              <input
                type="number"
                step="0.1"
                value={value}
                onChange={(e) => set(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
            </div>
          ))}

          {error && (
            <p className="text-[12px] text-[#FF5C5C] bg-[#FF5C5C]/10 border border-[#FF5C5C]/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-3 mt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-[9px] rounded-lg text-[13px] text-[#666460] bg-[#161616] border border-white/[0.07] hover:text-[#F0EDE6] transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-[9px] rounded-lg text-[13px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity disabled:opacity-50">
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}