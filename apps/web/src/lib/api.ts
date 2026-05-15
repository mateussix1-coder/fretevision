const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export type Session = {
  accessToken: string;
  user: { id: string; name: string; email: string; avatarUrl?: string | null };
  tenant: { id: string; name: string; slug: string };
  role: string;
};

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("fretevision.token");
}

export function setSession(session: Session) {
  window.localStorage.setItem("fretevision.token", session.accessToken);
  window.localStorage.setItem("fretevision.session", JSON.stringify(session));
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("fretevision.session");
  return raw ? (JSON.parse(raw) as Session) : null;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!response.ok) {
    let message = "Falha na requisicao.";
    try {
      const payload = await response.json();
      message = payload.message ?? message;
    } catch {}
    throw new Error(Array.isArray(message) ? message.join(", ") : message);
  }
  return response.json() as Promise<T>;
}

export async function uploadFile(path: string, file: File) {
  const body = new FormData();
  body.append("file", file);
  return api(path, { method: "POST", body });
}

export function downloadUrl(path: string) {
  return `${API_URL}${path}`;
}
