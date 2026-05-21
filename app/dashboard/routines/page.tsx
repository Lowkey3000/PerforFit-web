"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { api } from "@/lib/api";
import type { Routine, Profile, Exercise } from "@/lib/api";

// ─── Modal nueva rutina ───────────────────────────────────────────────────────

function NewRoutineModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (r: Routine) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!name.trim()) return setError("El nombre es obligatorio");
    setLoading(true);
    try {
      const r = await api.createRoutine({ name: name.trim(), description: description.trim() || undefined });
      onCreated(r);
    } catch {
      setError("Error al crear la rutina");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[#0f0f0f] border border-white/[0.1] rounded-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[16px] font-medium text-[#F0EDE6]">Nueva rutina</h2>
          <button
            onClick={onClose}
            className="text-[#666460] hover:text-[#F0EDE6] transition-colors"
          >
            <i className="ti ti-x" style={{ fontSize: 18 }} aria-hidden />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">
              Nombre *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Push / Pull / Legs"
              className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
            />
          </div>
          <div>
            <label className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-1 block">
              Descripción
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opcional"
              rows={3}
              className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors resize-none"
            />
          </div>

          {error && <p className="text-[12px] text-[#FF5C5C]">{error}</p>}

          <div className="flex gap-3 mt-1">
            <button
              onClick={onClose}
              className="flex-1 py-[9px] rounded-lg text-[13px] text-[#666460] bg-[#161616] border border-white/[0.07] hover:text-[#F0EDE6] transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-[9px] rounded-lg text-[13px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? "Creando..." : "Crear rutina"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Detalle de rutina (panel lateral) ────────────────────────────────────────

function RoutineDetailPanel({
  routine,
  onClose,
  onToggle,
  onDelete,
  onExerciseAdded,
}: {
  routine: Routine;
  onClose: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onExerciseAdded: (exercise: Exercise) => void;
}) {
  const [detail, setDetail] = useState<Routine | null>(null);
  const [loading, setLoading] = useState(true);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [newExerciseMuscleGroup, setNewExerciseMuscleGroup] = useState("");
  const [newExerciseType, setNewExerciseType] = useState("");
  const [newExerciseSets, setNewExerciseSets] = useState("");
  const [newExerciseReps, setNewExerciseReps] = useState("");
  const [newExerciseWeight, setNewExerciseWeight] = useState("");
  const [newExerciseDuration, setNewExerciseDuration] = useState("");
  const [addingExercise, setAddingExercise] = useState(false);
  const [exerciseError, setExerciseError] = useState("");

  useEffect(() => {
    setLoading(true);
    api.routine(routine.id)
      .then(setDetail)
      .catch(() => setDetail(routine))
      .finally(() => setLoading(false));
  }, [routine.id]);

  const handleAddExercise = async () => {
    if (!newExerciseName.trim()) {
      setExerciseError("El nombre del ejercicio es obligatorio");
      return;
    }

    if (!newExerciseMuscleGroup.trim()) {
      setExerciseError("El grupo muscular es obligatorio");
      return;
    }

    if (!newExerciseType.trim()) {
      setExerciseError("El tipo de ejercicio es obligatorio");
      return;
    }

    setAddingExercise(true);
    setExerciseError("");

    try {
      const exercise = await api.addExercise(routine.id, {
        name: newExerciseName.trim(),
        muscle_group: newExerciseMuscleGroup.trim(),
        exercise_type: newExerciseType.trim(),
        sets: newExerciseSets ? Number(newExerciseSets) : undefined,
        reps: newExerciseReps ? Number(newExerciseReps) : undefined,
        weight_kg: newExerciseWeight ? Number(newExerciseWeight) : undefined,
        duration_seconds: newExerciseDuration ? Number(newExerciseDuration) : undefined,
      });

      setDetail((prev) => {
        const exercises = prev?.exercises ? [...prev.exercises, exercise] : [exercise];
        return {
          ...(prev ?? routine),
          exercises,
          exercises_count: (prev?.exercises_count ?? routine.exercises_count ?? 0) + 1,
        };
      });
      onExerciseAdded(exercise);
      setNewExerciseName("");
      setNewExerciseSets("");
      setNewExerciseReps("");
      setNewExerciseWeight("");
      setNewExerciseDuration("");
    } catch (err: any) {
      setExerciseError(err?.message ?? "No se pudo agregar el ejercicio");
    } finally {
      setAddingExercise(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-[380px] bg-[#0f0f0f] border-l border-white/[0.07] flex flex-col shadow-2xl">
      {/* Header */}
      <div className="h-[52px] border-b border-white/[0.07] flex items-center justify-between px-5 flex-shrink-0">
        <span className="text-[13px] font-medium text-[#F0EDE6] truncate pr-4">
          {routine.name}
        </span>
        <button
          onClick={onClose}
          className="text-[#666460] hover:text-[#F0EDE6] flex-shrink-0"
        >
          <i className="ti ti-x" style={{ fontSize: 18 }} aria-hidden />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {/* Badge + acciones */}
        <div className="flex items-center gap-2 mb-4">
          <span
            className={`text-[10px] px-2 py-[3px] rounded font-medium ${
              routine.is_active
                ? "bg-[#C8F135]/10 text-[#C8F135] border border-[#C8F135]/28"
                : "bg-[#161616] text-[#666460] border border-white/[0.07]"
            }`}
          >
            {routine.is_active ? "Activa" : "Pausada"}
          </span>
          <span className="text-[11px] text-[#666460]">
            {detail?.exercises?.length ?? routine.exercises_count ?? 0} ejercicios
          </span>
        </div>

        {routine.description && (
          <p className="text-[13px] text-[#666460] mb-5 leading-relaxed">
            {routine.description}
          </p>
        )}

        {/* Ejercicios */}
        <div className="mb-5">
          <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-3">
            Ejercicios
          </p>
          {loading ? (
            <div className="flex flex-col gap-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-[52px] bg-[#161616] rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : detail?.exercises && detail.exercises.length > 0 ? (
            <div className="flex flex-col gap-2">
              {detail.exercises
                .sort((a, b) => a.order - b.order)
                .map((ex) => (
                  <div
                    key={ex.id}
                    className="flex items-center gap-3 bg-[#161616] border border-white/[0.05] rounded-lg px-3 py-[10px]"
                  >
                    <div className="w-7 h-7 rounded bg-[#0f0f0f] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
                      <i
                        className="ti ti-barbell"
                        style={{ fontSize: 13, color: "#C8F135" }}
                        aria-hidden
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#F0EDE6] truncate">
                        {ex.name}
                      </p>
                      <p className="text-[11px] text-[#666460]">
                        {[
                          ex.sets && ex.reps && `${ex.sets}×${ex.reps}`,
                          ex.weight_kg && `${ex.weight_kg} kg`,
                          ex.duration_seconds && `${ex.duration_seconds}s`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-[13px] text-[#666460]">Sin ejercicios aún</p>
          )}

          <div className="mt-5 border-t border-white/[0.07] pt-5">
            <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-3">
              Agregar ejercicio
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={newExerciseName}
                onChange={(e) => setNewExerciseName(e.target.value)}
                placeholder="Nombre del ejercicio"
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
              <input
                value={newExerciseMuscleGroup}
                onChange={(e) => setNewExerciseMuscleGroup(e.target.value)}
                placeholder="Grupo muscular"
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
              <input
                value={newExerciseType}
                onChange={(e) => setNewExerciseType(e.target.value)}
                placeholder="Tipo de ejercicio"
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
              <input
                value={newExerciseSets}
                onChange={(e) => setNewExerciseSets(e.target.value)}
                placeholder="Series"
                type="number"
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
              <input
                value={newExerciseReps}
                onChange={(e) => setNewExerciseReps(e.target.value)}
                placeholder="Repeticiones"
                type="number"
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
              <input
                value={newExerciseWeight}
                onChange={(e) => setNewExerciseWeight(e.target.value)}
                placeholder="Peso (kg)"
                type="number"
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
              <input
                value={newExerciseDuration}
                onChange={(e) => setNewExerciseDuration(e.target.value)}
                placeholder="Duración (s)"
                type="number"
                className="w-full bg-[#161616] border border-white/[0.07] rounded-lg px-3 py-[9px] text-[13px] text-[#F0EDE6] placeholder-[#444] outline-none focus:border-white/20 transition-colors"
              />
            </div>
            {exerciseError && <p className="text-[12px] text-[#FF5C5C] mt-3">{exerciseError}</p>}
            <button
              onClick={handleAddExercise}
              disabled={addingExercise}
              className="mt-4 px-4 py-[9px] rounded-lg text-[13px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {addingExercise ? "Agregando..." : "Agregar ejercicio"}
            </button>
          </div>
        </div>
      </div>

      {/* Footer acciones */}
      <div className="p-5 border-t border-white/[0.07] flex flex-col gap-2">
        <button
          onClick={onToggle}
          className="w-full py-[9px] rounded-lg text-[13px] font-medium border transition-colors border-white/[0.1] text-[#F0EDE6] hover:bg-[#161616]"
        >
          {routine.is_active ? "Pausar rutina" : "Activar rutina"}
        </button>
        <button
          onClick={onDelete}
          className="w-full py-[9px] rounded-lg text-[13px] text-[#FF5C5C] hover:bg-[#FF5C5C]/5 border border-transparent hover:border-[#FF5C5C]/20 transition-colors"
        >
          Eliminar rutina
        </button>
      </div>
    </div>
  );
}

export default function RoutinesPage() {
  const [user, setUser] = useState<Profile | null>(null);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState<Routine | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "paused">("all");

  useEffect(() => {
    Promise.allSettled([api.profile(), api.routines()]).then(([p, r]) => {
      if (p.status === "fulfilled") setUser(p.value);
      if (r.status === "fulfilled") setRoutines(r.value);
      setLoading(false);
    });
  }, []);

  const userName = user ? `${user.first_name} ${user.last_name}`.trim() : "Usuario";
  const today = new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const filtered = routines.filter((r) => {
    if (filter === "active") return r.is_active;
    if (filter === "paused") return !r.is_active;
    return true;
  });

  const handleToggle = async (routine: Routine) => {
    try {
      const updated = await api.toggleRoutine(routine.id, !routine.is_active);
      setRoutines((prev) => prev.map((r) => (r.id === routine.id ? updated : r)));
      if (selected?.id === routine.id) setSelected(updated);
    } catch {
      // silent
    }
  };

  const handleDelete = async (routine: Routine) => {
    if (!confirm(`¿Eliminar "${routine.name}"?`)) return;
    try {
      await api.deleteRoutine(routine.id);
      setRoutines((prev) => prev.filter((r) => r.id !== routine.id));
      if (selected?.id === routine.id) setSelected(null);
    } catch {
      // silent
    }
  };

  const handleExerciseAdded = (exercise: Exercise) => {
    setRoutines((prev) =>
      prev.map((r) =>
        r.id === selected?.id
          ? { ...r, exercises_count: (r.exercises_count ?? 0) + 1 }
          : r
      )
    );
  };

  return (
    <div className="flex min-h-screen bg-[#090909]">
      <Sidebar userName={userName} fitnessLevel={user?.fitness_level ?? "beginner"} />

      <div className="flex-1 flex flex-col overflow-auto">
        {/* Topbar */}
        <div className="h-[52px] border-b border-white/[0.07] flex items-center justify-between px-7 flex-shrink-0">
          <span
            className="text-[20px] tracking-wide text-[#F0EDE6]"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            MIS RUTINAS
          </span>
          <div className="flex items-center gap-4">
            <span className="text-[12px] text-[#666460] capitalize">{today}</span>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-[6px] px-[14px] py-[7px] rounded-lg text-[12px] font-semibold bg-[#C8F135] text-[#0a0a0a] hover:opacity-90 transition-opacity"
            >
              <i className="ti ti-plus" style={{ fontSize: 14 }} aria-hidden />
              Nueva rutina
            </button>
          </div>
        </div>

        <div className="p-7 flex flex-col gap-5">
          {/* Stats rápidas */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#0f0f0f] border border-[#C8F135]/28 rounded-xl p-5 bg-[#C8F135]/[0.07]">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Total</p>
              <p className="text-[28px] leading-none text-[#C8F135]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {routines.length}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">rutinas creadas</p>
            </div>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Activas</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {routines.filter((r) => r.is_active).length}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">en uso</p>
            </div>
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl p-5">
              <p className="text-[11px] text-[#666460] uppercase tracking-[0.5px] mb-2">Ejercicios totales</p>
              <p className="text-[28px] leading-none text-[#F0EDE6]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>
                {routines.reduce((acc, r) => acc + (r.exercises_count ?? 0), 0)}
              </p>
              <p className="text-[11px] text-[#666460] mt-1">entre todas las rutinas</p>
            </div>
          </div>

          {/* Filtro */}
          <div className="flex gap-2">
            {(["all", "active", "paused"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-[6px] rounded-lg text-[12px] transition-colors border ${
                  filter === f
                    ? "bg-[#C8F135]/10 text-[#C8F135] border-[#C8F135]/28"
                    : "bg-[#0f0f0f] text-[#666460] border-white/[0.07] hover:text-[#F0EDE6]"
                }`}
              >
                {f === "all" ? "Todas" : f === "active" ? "Activas" : "Pausadas"}
              </button>
            ))}
          </div>

          {/* Lista */}
          <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-5 flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-[68px] bg-[#161616] rounded-lg animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-10 text-center">
                <i className="ti ti-barbell" style={{ fontSize: 32, color: "#333" }} aria-hidden />
                <p className="text-[13px] text-[#666460] mt-3">
                  {filter === "all"
                    ? "No tienes rutinas aún. ¡Crea la primera!"
                    : `No hay rutinas ${filter === "active" ? "activas" : "pausadas"}`}
                </p>
                {filter === "all" && (
                  <button
                    onClick={() => setShowModal(true)}
                    className="mt-4 px-4 py-[8px] rounded-lg text-[12px] font-semibold bg-[#C8F135] text-[#0a0a0a]"
                  >
                    Crear rutina
                  </button>
                )}
              </div>
            ) : (
              filtered.map((r, i) => (
                <div
                  key={r.id}
                  className={`flex items-center gap-4 px-5 py-[14px] cursor-pointer transition-colors hover:bg-[#161616] ${
                    i !== filtered.length - 1 ? "border-b border-white/[0.05]" : ""
                  } ${selected?.id === r.id ? "bg-[#161616]" : ""}`}
                  onClick={() => setSelected(r)}
                >
                  <div className="w-10 h-10 rounded-lg bg-[#161616] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
                    <i
                      className="ti ti-barbell"
                      style={{ fontSize: 18, color: r.is_active ? "#C8F135" : "#444" }}
                      aria-hidden
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium text-[#F0EDE6] truncate">{r.name}</p>
                    <p className="text-[11px] text-[#666460] mt-[2px]">
                      {r.exercises_count ?? 0} ejercicios
                      {r.description ? ` · ${r.description}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span
                      className={`text-[10px] px-2 py-[3px] rounded font-medium ${
                        r.is_active
                          ? "bg-[#C8F135]/10 text-[#C8F135] border border-[#C8F135]/28"
                          : "bg-[#161616] text-[#666460] border border-white/[0.07]"
                      }`}
                    >
                      {r.is_active ? "Activa" : "Pausada"}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggle(r);
                      }}
                      className="text-[#666460] hover:text-[#F0EDE6] transition-colors"
                      title={r.is_active ? "Pausar" : "Activar"}
                    >
                      <i
                        className={`ti ${r.is_active ? "ti-player-pause" : "ti-player-play"}`}
                        style={{ fontSize: 16 }}
                        aria-hidden
                      />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(r);
                      }}
                      className="text-[#666460] hover:text-[#FF5C5C] transition-colors"
                      title="Eliminar"
                    >
                      <i className="ti ti-trash" style={{ fontSize: 16 }} aria-hidden />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Panel detalle */}
      {selected && (
        <RoutineDetailPanel
          routine={selected}
          onClose={() => setSelected(null)}
          onToggle={() => selected && handleToggle(selected)}
          onDelete={() => selected && handleDelete(selected)}
          onExerciseAdded={handleExerciseAdded}
        />
      )}

      {/* Modal nueva rutina */}
      {showModal && (
        <NewRoutineModal
          onClose={() => setShowModal(false)}
          onCreated={(r) => {
            setRoutines((prev) => [...prev, r]);
            setShowModal(false);
            setSelected(r);
          }}
        />
      )}
    </div>
  );
}