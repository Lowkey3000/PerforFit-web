import { authFetch } from "./auth";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ApiMeasurement {
  id: number;
  weight_kg: number;
  height_cm?: number;
  body_fat_percentage?: number;
  created_at: string;
}

export interface Measurement {
  id: number;
  weight: number;
  height?: number;
  body_fat?: number;
  created_at: string;
}

export interface Profile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  fitness_level?: "beginner" | "intermediate" | "advanced";
}

export interface Exercise {
  id: number;
  name: string;
  sets?: number;
  reps?: number;
  weight_kg?: number;
  duration_seconds?: number;
  notes?: string;
  muscle_group?: string;
  exercise_type?: string;
  order: number;
}

export type ExerciseCreatePayload = {
  name: string;
  sets?: number;
  reps?: number;
  weight_kg?: number;
  duration_seconds?: number;
  notes?: string;
  muscle_group: string;
  exercise_type: string;
};

export interface Routine {
  id: number;
  name: string;
  description?: string;
  exercises_count?: number;
  exercises?: Exercise[];
  is_active: boolean;
  created_at: string;
}

export interface WorkoutSession {
  id: number;
  routine?: { id: number; name: string };
  duration_minutes?: number;
  notes?: string;
  created_at: string;
}

export interface WorkoutSessionDetail extends WorkoutSession {
  exercises_done?: Array<{
    exercise_name: string;
    sets_done?: number;
    reps_done?: number;
    weight_kg?: number;
  }>;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await authFetch(url, options);
  if (!res.ok) {
    let message = `Error ${res.status}`;
    try {
      const body = await res.json();
      message =
        body?.detail ??
        body?.message ??
        body?.non_field_errors?.[0] ??
        Object.values(body)?.[0] ??
        message;
      if (Array.isArray(message)) message = message[0];
    } catch {}
    throw new Error(String(message));
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

function get<T>(url: string) {
  return request<T>(url);
}

function post<T>(url: string, body: unknown) {
  return request<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function patch<T>(url: string, body: unknown) {
  return request<T>(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function del(url: string) {
  return request<void>(url, { method: "DELETE" });
}

type MeasurementCreatePayload =
  | {
      weight: number;
      height?: number;
      body_fat?: number;
    }
  | {
      weight_kg: number;
      height_cm?: number;
      body_fat_percentage?: number;
    };

function normalizeMeasurement(m: ApiMeasurement): Measurement {
  return {
    id: m.id,
    weight: m.weight_kg,
    height: m.height_cm,
    body_fat: m.body_fat_percentage,
    created_at: m.created_at,
  };
}

function toMeasurementPayload(data: MeasurementCreatePayload) {
  return {
    weight_kg: "weight" in data ? data.weight : data.weight_kg,
    height_cm: "height" in data ? data.height : data.height_cm,
    body_fat_percentage: "body_fat" in data ? data.body_fat : data.body_fat_percentage,
  };
}

// ─── API ──────────────────────────────────────────────────────────────────────

export const api = {
  // Profile
  profile: () => get<Profile>("/api/v1/auth/profile/"),
  updateProfile: (data: Partial<Profile>) =>
    patch<Profile>("/api/v1/auth/profile/", data),

  // Measurements
  measurements: () =>
    get<ApiMeasurement[]>("/api/v1/auth/measurements/").then((data) => data.map(normalizeMeasurement)),
  createMeasurement: (data: MeasurementCreatePayload) =>
    post<ApiMeasurement>("/api/v1/auth/measurements/", toMeasurementPayload(data)).then(normalizeMeasurement),
  deleteMeasurement: (id: number) =>
    del(`/api/v1/auth/measurements/${id}/`),

  // Routines
  routines: () => get<Routine[]>("/api/v1/workouts/routines/"),
  routine: (id: number) => get<Routine>(`/api/v1/workouts/routines/${id}/`),
  createRoutine: (data: Pick<Routine, "name" | "description">) =>
    post<Routine>("/api/v1/workouts/routines/", data),
  updateRoutine: (id: number, data: Partial<Routine>) =>
    patch<Routine>(`/api/v1/workouts/routines/${id}/`, data),
  deleteRoutine: (id: number) =>
    del(`/api/v1/workouts/routines/${id}/`),
  toggleRoutine: async (id: number, is_active: boolean) => {
    try {
      const result = await patch<Routine>(`/api/v1/workouts/routines/${id}/`, { is_active });
      if (result === undefined) return api.routine(id);
      return result;
    } catch (err: any) {
      const msg = typeof err === "string" ? err : err?.message;
      if (
        msg?.includes("404") ||
        msg?.includes("405") ||
        msg?.includes("not found") ||
        msg?.includes("method not allowed")
      ) {
        const action = is_active ? "activate" : "deactivate";

        const fallbackEndpoints = [
          `/api/v1/workouts/routines/${id}/${action}/`,
          `/api/v1/workouts/routines/${id}/toggle/`,
        ];

        for (const endpoint of fallbackEndpoints) {
          try {
            return await post<Routine>(endpoint, { is_active });
          } catch {
            try {
              return await patch<Routine>(endpoint, { is_active });
            } catch {
              // ignore and try next fallback endpoint
            }
          }
        }
      }
      throw err;
    }
  },

  // Exercises (dentro de una rutina)
  addExercise: async (routineId: number, data: ExerciseCreatePayload) => {
    try {
      return await post<Exercise>(`/api/v1/workouts/routines/${routineId}/exercises/`, data);
    } catch (err: any) {
      const msg = typeof err === "string" ? err : err?.message;
      if (msg?.includes("404") || msg?.includes("not found") || msg?.includes("400")) {
        return post<Exercise>(`/api/v1/workouts/exercises/`, { routine_id: routineId, ...data });
      }
      throw err;
    }
  },
  deleteExercise: (routineId: number, exerciseId: number) =>
    del(`/api/v1/workouts/routines/${routineId}/exercises/${exerciseId}/`),

  // Sessions
  sessions: () => get<WorkoutSession[]>("/api/v1/progress/sessions/"),
  session: (id: number) =>
    get<WorkoutSessionDetail>(`/api/v1/progress/sessions/${id}/`),
  createSession: (data: { routine_id?: number; duration_minutes?: number; notes?: string }) =>
    post<WorkoutSession>("/api/v1/progress/sessions/", data),
  deleteSession: (id: number) =>
    del(`/api/v1/progress/sessions/${id}/`),
};