import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback, useRef } from "react";
import { Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { BuscaCliente } from "@/components/clientes/BuscaCliente";
import { ClienteCard } from "@/components/clientes/ClienteCard";
import { ClienteDetalhes } from "@/components/clientes/ClienteDetalhes";
import { ModalSenha } from "@/components/clientes/ModalSenha";
import { buscarClientes, getToken, clearToken } from "@/lib/api";
import type { Contrato } from "@/data/clientes-db";

export const Route = createFileRoute("/clientes")({
  head: () => ({
    meta: [
      { title: "Clientes — Telecom Calc" },
      {
        name: "description",
        content: "Busque clientes antigos por ID ou nome e visualize detalhes do contrato.",
      },
    ],
  }),
  component: ClientesPage,
});

const MAX_RESULTADOS = 20;
const DEBOUNCE_MS = 500;

function ClientesPage() {
  const [autenticado, setAutenticado] = useState(!!getToken());
  const [termo, setTermo] = useState("");
  const [resultados, setResultados] = useState<Contrato[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [buscou, setBuscou] = useState(false);
  const [selecionado, setSelecionado] = useState<Contrato | null>(null);
  const [aberto, setAberto] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const fazerBusca = useCallback(async (t: string) => {
    const trimmed = t.trim();
    if (trimmed.length < 3) {
      setResultados([]);
      setBuscou(false);
      return;
    }

    setCarregando(true);
    setBuscou(true);

    try {
      const dados = await buscarClientes(trimmed);
      setResultados(dados);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro na busca";
      if (msg.includes("Sessão expirada") || msg.includes("Não autenticado")) {
        clearToken();
        setAutenticado(false);
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }
      toast.error(msg);
      setResultados([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => fazerBusca(termo), DEBOUNCE_MS);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [termo, fazerBusca]);

  if (!autenticado) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-primary-foreground"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
          >
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold leading-tight">Clientes</h1>
            <p className="text-xs text-muted-foreground">Acesso restrito</p>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-border/70 bg-card/40 p-10 text-center text-sm text-muted-foreground">
          É necessário autenticar-se para acessar a base de clientes.
        </div>

        <ModalSenha onAuth={() => setAutenticado(true)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl text-primary-foreground"
          style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
        >
          <Users className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold leading-tight">Clientes</h1>
          <p className="text-xs text-muted-foreground">
            Pesquise por ID ou nome do cliente
          </p>
        </div>
      </div>

      <BuscaCliente value={termo} onChange={setTermo} />

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        {buscou && !carregando ? (
          <span>{resultados.length} cliente{resultados.length !== 1 ? "s" : ""} encontrado{resultados.length !== 1 ? "s" : ""}</span>
        ) : (
          <span>&nbsp;</span>
        )}
      </div>

      <div className="mt-4">
        {!buscou ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-card/40 p-10 text-center text-sm text-muted-foreground">
            Digite pelo menos 3 caracteres para buscar.
          </div>
        ) : carregando ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : resultados.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-card/40 p-10 text-center text-sm text-muted-foreground">
            Nenhum cliente encontrado
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {resultados.slice(0, MAX_RESULTADOS).map((c) => (
              <ClienteCard
                key={c.id}
                cliente={c}
                onClick={() => {
                  setSelecionado(c);
                  setAberto(true);
                }}
              />
            ))}
          </div>
        )}
      </div>

      <ClienteDetalhes cliente={selecionado} open={aberto} onOpenChange={setAberto} />
    </div>
  );
}
