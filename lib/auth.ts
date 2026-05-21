const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  fitness_level?: "beginner" | "intermediate" | "advanced";
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ApiError {
  message: string;
  field?: string;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.ok) return res.json() as Promise<T>;

  let message = "Error inesperado";
  try {
    const body = await res.json();
    message =
      body?.detail ??
      body?.non_field_errors?.[0] ??
      Object.values(body)?.[0] ??
      message;
    if (Array.isArray(message)) message = message[0];
  } catch {}
  throw new Error(String(message));
}

export async function login(payload: LoginPayload): Promise<AuthTokens> {
  const res = await fetch(`${API_BASE}/api/v1/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<AuthTokens>(res);
}

export async function register(payload: RegisterPayload): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/api/v1/auth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function refreshToken(refresh: string): Promise<{ access: string }> {
  const res = await fetch(`${API_BASE}/api/v1/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  return handleResponse(res);
}

export function saveTokens(tokens: AuthTokens) {
  localStorage.setItem("access_token", tokens.access);
  localStorage.setItem("refresh_token", tokens.refresh);

  // También en cookie para que el middleware lo lea
  document.cookie = `access_token=${tokens.access}; path=/; max-age=3600; SameSite=Lax`;
}

export function getAccessToken(): string | null {
  return localStorage.getItem("access_token");
}

export function getRefreshToken(): string | null {
  return localStorage.getItem("refresh_token");
}

export function clearTokens() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  document.cookie = "access_token=; path=/; max-age=0";
}

export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  let access = getAccessToken();

  const makeRequest = (token: string | null) =>
    fetch(`${API_BASE}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {}),
      },
    });

  let res = await makeRequest(access);

  if (res.status === 401) {
    const refresh = getRefreshToken();
    if (refresh) {
      try {
        const refreshed = await refreshToken(refresh);
        localStorage.setItem("access_token", refreshed.access);
        res = await makeRequest(refreshed.access);
      } catch {
        clearTokens();
        window.location.href = "/login";
      }
    } else {
      clearTokens();
      window.location.href = "/login";
    }
  }

  return res;
}