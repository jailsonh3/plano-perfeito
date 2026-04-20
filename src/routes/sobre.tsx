import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Fórmulas e regras — Telecom Calc" },
      {
        name: "description",
        content:
          "Referência rápida das fórmulas usadas: proporcional, isenção <5 dias e multa de fidelidade.",
      },
      { property: "og:title", content: "Fórmulas e regras — Telecom Calc" },
      { property: "og:description", content: "Referência para o atendente." },
    ],
  }),
  component: SobrePage,
});

function SobrePage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Fórmulas & regras</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Referência rápida usada pelo atendente.
        </p>

        <div className="mt-6 grid gap-4">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Mês comercial</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                Todos os cálculos diários consideram <strong className="text-foreground">30
                dias</strong> por mês.
              </p>
              <Code>diária = valor_mensal ÷ 30</Code>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Proporcional — Pós-pago</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>O cliente paga após o uso. Cobrança na próxima fatura:</p>
              <Code>total = (dias_antigos × diária_antiga) + (dias_novos × diária_nova)</Code>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Proporcional — Pré-pago</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>Cliente já pagou o ciclo. Mostra apenas a diferença até o vencimento:</p>
              <Code>complemento = dias_restantes × (diária_nova − diária_antiga)</Code>
            </CardContent>
          </Card>

          <Card className="border-warning/40 bg-warning/5">
            <CardHeader>
              <CardTitle className="text-base text-warning">Regra de isenção</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                Se os dias de uso no novo plano forem <strong className="text-foreground">menores
                que 5</strong>, o valor proporcional do novo plano é{" "}
                <strong className="text-foreground">R$ 0,00</strong>.
              </p>
              <p>A partir do 5º dia, cobra integral por cada dia.</p>
            </CardContent>
          </Card>

          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Multa de fidelidade</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <Code>multa = mensalidade × meses_restantes × 0,30</Code>
              <p>
                Sempre conferir se houve renovação automática por upgrade/downgrade recente.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-border/60 bg-secondary/40 px-3 py-2 text-xs text-foreground">
      <code>{children}</code>
    </pre>
  );
}
