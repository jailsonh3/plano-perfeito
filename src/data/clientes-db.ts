import type { Contrato } from "./clientes";

const isBrowser = typeof window !== "undefined";

export type { Contrato };

export async function buscarClientes(termo: string): Promise<Contrato[]> {
  if (!isBrowser) return [];

  const t = termo.trim();
  if (!t) return [];

  try {
    const res = await fetch(`/api/clientes?busca=${encodeURIComponent(t)}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.resultados as Contrato[];
  } catch {
    return [];
  }
}
