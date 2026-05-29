import { createFileRoute } from "@tanstack/react-router";
import { clientes } from "../../data/clientes";

function normalizar(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export const Route = createFileRoute("/api/clientes")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const busca = url.searchParams.get("busca") ?? "";
        const termo = busca.trim();
        if (!termo) {
          return Response.json({ resultados: [] });
        }

        const termoNorm = normalizar(termo);
        const resultados = clientes.filter((c) => {
          return (
            c.id.includes(termo) ||
            normalizar(c.cliente).includes(termoNorm) ||
            normalizar(c.cidade).includes(termoNorm)
          );
        });

        return Response.json({ resultados: resultados.slice(0, 100) });
      },
    },
  },
});
