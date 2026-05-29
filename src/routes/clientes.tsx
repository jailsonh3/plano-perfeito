import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useDeferredValue, useRef, useState } from "react";
import { Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BuscaCliente } from "@/components/clientes/BuscaCliente";
import { ClienteCard } from "@/components/clientes/ClienteCard";
import { ClienteDetalhes } from "@/components/clientes/ClienteDetalhes";
import { buscarClientes, type Contrato } from "@/data/clientes-db";
import { Header } from "@/components/Header";
import { ModalSenha, getAuthStatus } from "@/components/clientes/ModalSenha";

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

function ClientesPage() {
  const [autorizado, setAutorizado] = useState(getAuthStatus);
  const [termo, setTermo] = useState("");
  const termoDiferido = useDeferredValue(termo);
  const [resultados, setResultados] = useState<Contrato[]>([]);
  const [carregando, setCarregando] = useState(false);
  const idRef = useRef(0);

  useEffect(() => {
    const t = termoDiferido.trim();
    if (!t) {
      setResultados([]);
      setCarregando(false);
      return;
    }

    const id = ++idRef.current;
    setCarregando(true);

    buscarClientes(t)
      .then((res) => {
        if (id === idRef.current) {
          setResultados(res);
          setCarregando(false);
        }
      })
      .catch(() => {
        if (id === idRef.current) {
          setResultados([]);
          setCarregando(false);
        }
      });
  }, [termoDiferido]);

  const [selecionado, setSelecionado] = useState<Contrato | null>(null);
  const [aberto, setAberto] = useState(false);

  const temBusca = termoDiferido.trim().length > 0;

  return (
    <div className="min-h-screen">
      <Header />
      <ModalSenha open={!autorizado} onConfirm={() => setAutorizado(true)} />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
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

        {autorizado && (
          <>
            <BuscaCliente value={termo} onChange={setTermo} />

            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
              {temBusca && !carregando ? (
                <span>
                  {resultados.length}{" "}
                  {resultados.length === 1 ? "cliente encontrado" : "clientes encontrados"}
                </span>
              ) : (
                <span>&nbsp;</span>
              )}
            </div>

            <div className="mt-4">
              {!temBusca ? (
                <div className="rounded-xl border border-dashed border-border/70 bg-card/40 p-10 text-center text-sm text-muted-foreground">
                  Digite um ID ou nome para começar a busca.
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
                  {resultados.map((c) => (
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
          </>
        )}
      </main>
    </div>
  );
}
