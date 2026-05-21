"use client";

import { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { api } from "@/lib/api";
import type { Profile, Measurement, Routine, WorkoutSession } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Message {
  role: "user" | "assistant";
  content: string;
}

// ─── Sugerencias rápidas ──────────────────────────────────────────────────────

const QUICK_PROMPTS = [
  "Genera un plan de entrenamiento para esta semana",
  "Analiza mi progreso de peso y dame recomendaciones",
  "¿Qué ejercicios debo priorizar según mis rutinas?",
  "Dame consejos de recuperación y descanso",
];

// ─── Burbuja de mensaje ───────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-[#C8F135]/10 border border-[#C8F135]/28 flex items-center justify-center flex-shrink-0 mr-3 mt-[2px]">
          <i className="ti ti-sparkles" style={{ fontSize: 13, color: "#C8F135" }} aria-hidden />
        </div>
      )}

      <div
        className={`max-w-[80%] rounded-xl px-4 py-3 text-[13px] leading-relaxed ${
          isUser
            ? "bg-[#C8F135] text-[#0a0a0a] font-medium"
            : "bg-[#161616] border border-white/[0.07] text-[#F0EDE6]"
        }`}
        style={{ whiteSpace: "pre-wrap" }}
      >
        {message.content}
      </div>
    </div>
  );
}

// ─── Indicador typing ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex justify-start mb-4">
      <div className="w-7 h-7 rounded-lg bg-[#C8F135]/10 border border-[#C8F135]/28 flex items-center justify-center flex-shrink-0 mr-3">
        <i className="ti ti-sparkles" style={{ fontSize: 13, color: "#C8F135" }} aria-hidden />
      </div>
      <div className="bg-[#161616] border border-white/[0.07] rounded-xl px-4 py-3 flex items-center gap-[5px]">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#666460",
              display: "inline-block",
              animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
        <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-5px)} }`}</style>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AICoachPage() {
  const [user, setUser] = useState<Profile | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    Promise.allSettled([
      api.profile(),
      api.measurements(),
      api.routines(),
      api.sessions(),
    ]).then(([p, m, r, s]) => {
      if (p.status === "fulfilled") setUser(p.value);
      if (m.status === "fulfilled") setMeasurements(m.value);
      if (r.status === "fulfilled") setRoutines(r.value);
      if (s.status === "fulfilled") setSessions(s.value);
      setDataLoading(false);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Construir contexto del sistema con datos del usuario
  const buildSystemPrompt = () => {
    const sortedMeasurements = [...measurements].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    const latestMeasurement = sortedMeasurements[0];

    const thisMonth = sessions.filter((s) => {
      const d = new Date(s.created_at);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const activeRoutines = routines.filter((r) => r.is_active);
    const totalMinutes = sessions.reduce((acc, s) => acc + (s.duration_minutes ?? 0), 0);

    return `Eres un coach de fitness personal llamado PerforFit AI. Eres experto en entrenamiento, nutrición y bienestar. Tu tono es motivador, directo y profesional. Responde siempre en español.

DATOS DEL USUARIO:
- Nombre: ${user ? `${user.first_name} ${user.last_name}` : "Usuario"}
- Nivel de fitness: ${user?.fitness_level ?? "principiante"}
- Objetivo: ${user?.goal ?? "No especificado"}

MEDIDAS ACTUALES:
${latestMeasurement ? `- Peso: ${latestMeasurement.weight} kg
- Talla: ${latestMeasurement.height ? `${latestMeasurement.height} cm` : "No registrada"}
- Grasa corporal: ${latestMeasurement.body_fat ? `${latestMeasurement.body_fat}%` : "No registrada"}` : "- Sin medidas registradas"}

ACTIVIDAD:
- Sesiones este mes: ${thisMonth.length}
- Total de sesiones: ${sessions.length}
- Tiempo total de entrenamiento: ${Math.round(totalMinutes / 60)} horas
- Rutinas activas: ${activeRoutines.length} (${activeRoutines.map((r) => r.name).join(", ") || "ninguna"})

Usa estos datos para dar recomendaciones personalizadas. Sé específico y útil. Si el usuario no tiene datos, anímale a registrarlos. Usa formato legible con saltos de línea cuando sea apropiado.`;
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: Message = { role: "user", content: text.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_OLLAMA_URL ?? "http://localhost:11434"}/api/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "llama3.1:8b",
            stream: false,
            messages: [
              { role: "system", content: buildSystemPrompt() },
              ...newMessages.map((m) => ({
                role: m.role,
                content: m.content,
              })),
            ],
          }),
        }
      );

      const data = await response.json();
      const assistantText =
        data.message?.content ??
        "No pude generar una respuesta. Intenta de nuevo.";

      setMessages((prev) => [...prev, { role: "assistant", content: assistantText }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Hubo un error de conexión. Verifica tu conexión e intenta de nuevo.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const userName = user ? `${user.first_name} ${user.last_name}`.trim() : "Usuario";
  const today = new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex min-h-screen bg-[#090909]">
      <Sidebar userName={userName} fitnessLevel={user?.fitness_level ?? "beginner"} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <div className="h-[52px] border-b border-white/[0.07] flex items-center justify-between px-7 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span
              className="text-[20px] tracking-wide text-[#F0EDE6]"
              style={{ fontFamily: "'Bebas Neue', sans-serif" }}
            >
              IA COACH
            </span>
            <span className="text-[10px] bg-[#C8F135]/10 text-[#C8F135] border border-[#C8F135]/28 px-2 py-[2px] rounded font-medium">
              Llama 3.1 8B
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[12px] text-[#666460] capitalize">{today}</span>
            {messages.length > 0 && (
              <button
                onClick={() => setMessages([])}
                className="text-[12px] text-[#666460] hover:text-[#F0EDE6] transition-colors flex items-center gap-1"
              >
                <i className="ti ti-refresh" style={{ fontSize: 14 }} aria-hidden />
                Nueva conversación
              </button>
            )}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto px-7 py-5">
          {messages.length === 0 ? (
            /* Estado vacío */
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-[#C8F135]/10 border border-[#C8F135]/28 flex items-center justify-center mb-4">
                <i className="ti ti-sparkles" style={{ fontSize: 24, color: "#C8F135" }} aria-hidden />
              </div>
              <h2
                className="text-[22px] text-[#F0EDE6] mb-2"
                style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em" }}
              >
                TU COACH PERSONAL IA
              </h2>
              <p className="text-[13px] text-[#666460] mb-8 leading-relaxed">
                {dataLoading
                  ? "Cargando tu perfil..."
                  : `Hola ${user?.first_name ?? ""}. Tengo acceso a tus datos de entrenamiento y medidas. Pregúntame lo que necesites.`}
              </p>

              {/* Quick prompts */}
              <div className="grid grid-cols-2 gap-2 w-full">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    disabled={loading || dataLoading}
                    className="text-left px-4 py-3 rounded-xl bg-[#0f0f0f] border border-white/[0.07] text-[12px] text-[#F0EDE6] hover:border-[#C8F135]/28 hover:bg-[#C8F135]/[0.04] transition-all disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">
              {messages.map((m, i) => (
                <MessageBubble key={i} message={m} />
              ))}
              {loading && <TypingIndicator />}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t border-white/[0.07] px-7 py-4 flex-shrink-0">
          <div className="max-w-2xl mx-auto flex gap-3 items-end">
            <div className="flex-1 bg-[#0f0f0f] border border-white/[0.07] rounded-xl px-4 py-3 focus-within:border-white/20 transition-colors">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Pregúntale a tu coach... (Enter para enviar)"
                rows={1}
                disabled={loading}
                className="w-full bg-transparent text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none resize-none leading-relaxed"
                style={{ maxHeight: 120 }}
              />
            </div>
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="w-10 h-10 rounded-xl bg-[#C8F135] text-[#0a0a0a] flex items-center justify-center hover:opacity-90 transition-opacity disabled:opacity-30 flex-shrink-0"
            >
              <i className="ti ti-arrow-up" style={{ fontSize: 16 }} aria-hidden />
            </button>
          </div>
          <p className="text-[10px] text-[#333] text-center mt-2 max-w-2xl mx-auto">
            IA Coach usa tus datos de entrenamiento para darte recomendaciones personalizadas.
          </p>
        </div>
      </div>
    </div>
  );
}