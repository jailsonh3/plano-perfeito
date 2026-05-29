import type { Contrato } from "@/data/clientes-db";

const API_BASE = "/api";

export function getToken(): string | null {
  return sessionStorage.getItem("auth_token");
}

export function setToken(t: string): void {
  sessionStorage.setItem("auth_token", t);
}

export function clearToken(): void {
  sessionStorage.removeItem("auth_token");
}

export async function login(senha: string): Promise<string> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ senha }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.erro || "Senha inválida");
  }

  const data = await res.json();
  setToken(data.token);
  return data.token;
}

export async function buscarClientes(termo: string): Promise<Contrato[]> {
  const token = getToken();
  if (!token) throw new Error("Não autenticado");

  const res = await fetch(`${API_BASE}/clientes?busca=${encodeURIComponent(termo)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 401) {
    clearToken();
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.erro || "Erro na busca");
  }

  const data = await res.json();
  return data.resultados;
}
