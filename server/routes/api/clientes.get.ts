import { defineEventHandler, getQuery } from "h3";
import { clientes } from "../../../src/data/clientes";

function normalizar(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export default defineEventHandler((event) => {
  const { busca } = getQuery(event) as { busca?: string };
  const termo = (busca ?? "").trim();
  if (!termo) {
    return { resultados: [] };
  }

  const termoNorm = normalizar(termo);
  const resultados = clientes.filter((c) => {
    return (
      c.id.includes(termo) ||
      normalizar(c.cliente).includes(termoNorm) ||
      normalizar(c.cidade).includes(termoNorm)
    );
  });

  return { resultados: resultados.slice(0, 100) };
});
