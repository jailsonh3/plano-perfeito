import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { differenceInCalendarDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarClock, Copy, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Header } from "@/components/Header";
import { CurrencyInput } from "@/components/CurrencyInput";
import { DateField } from "@/components/DateField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { formatBRL, ISENCAO_DIAS, MONTHLY_DAYS } from "@/lib/calc";

export const Route = createFileRoute("/vencimento")({
  head: () => ({
    meta: [
      { title: "Proporcional de Vencimento — Telecom Calc" },
      {
        name: "description",
        content:
          "Calcule o valor proporcional dos dias adicionais ao alterar apenas a data de vencimento do cliente.",
      },
      { property: "og:title", content: "Proporcional de Vencimento — Telecom Calc" },
      {
        property: "og:description",
        content: "Mudança apenas de data de vencimento — sem alteração de plano.",
      },
    ],
  }),
  component: VencimentoPage,
});

function VencimentoPage() {
  const [mensalidade, setMensalidade] = React.useState(0);
  const [vencAtual, setVencAtual] = React.useState<Date | undefined>();
  const [novoVenc, setNovoVenc] = React.useState<Date | undefined>();

  const diaria = mensalidade / MONTHLY_DAYS;
  const diasAdicionais =
    vencAtual && novoVenc
      ? Math.max(0, differenceInCalendarDays(novoVenc, vencAtual))
      : 0;
  const isencaoAplicada = diasAdicionais > 0 && diasAdicionais < ISENCAO_DIAS;
  const total = isencaoAplicada ? 0 : diasAdicionais * diaria;
  const podeCalcular = mensalidade > 0 && vencAtual && novoVenc && diasAdicionais > 0;

  const copiar = async () => {
    if (!podeCalcular || !vencAtual || !novoVenc) return;
    const linhas = [
      "📋 Mudança de data de vencimento",
      `Mensalidade: ${formatBRL(mensalidade)}`,
      `Vencimento atual: ${format(vencAtual, "dd/MM/yyyy", { locale: ptBR })}`,
      `Novo vencimento: ${format(novoVenc, "dd/MM/yyyy", { locale: ptBR })}`,
      "",
      `📅 Dias adicionais: ${diasAdicionais}`,
      `🧮 Diária: ${formatBRL(diaria)} (mensalidade ÷ 30)`,
      "",
      isencaoAplicada
        ? `🎁 Valor a Cobrar: ISENTO (menos de ${ISENCAO_DIAS} dias)`
        : `💰 Valor a Cobrar: ${formatBRL(total)}`,
    ];
    await navigator.clipboard.writeText(linhas.join("\n"));
    toast.success("Resumo copiado!", {
      description: "Cole no chat ou WhatsApp do cliente.",
    });
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Proporcional de Vencimento
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Apenas mudança da data de vencimento — sem alteração de plano.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr,1fr]">
          <Card className="border-border/60" style={{ boxShadow: "var(--shadow-card)" }}>
            <CardHeader>
              <CardTitle className="text-base">Dados do cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">
                  Valor da mensalidade
                </Label>
                <CurrencyInput value={mensalidade} onValueChange={setMensalidade} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Vencimento atual
                  </Label>
                  <DateField value={vencAtual} onChange={setVencAtual} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Novo vencimento
                  </Label>
                  <DateField value={novoVenc} onChange={setNovoVenc} />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                A nova data deve ser <strong>posterior</strong> ao vencimento atual. Os dias
                entre as duas datas são cobrados pela diária do plano.
              </p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card
              className="border-border/60 overflow-hidden"
              style={{
                background: podeCalcular ? "var(--gradient-primary)" : undefined,
                boxShadow: podeCalcular ? "var(--shadow-glow)" : "var(--shadow-card)",
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary-foreground/80">
                  <Wallet className="h-4 w-4" />
                  Valor a Cobrar
                </div>
                <div className="mt-2 text-4xl font-bold text-primary-foreground sm:text-5xl">
                  {formatBRL(podeCalcular ? total : 0)}
                </div>
                {!podeCalcular && (
                  <p className="mt-2 text-xs text-primary-foreground/70">
                    Preencha os campos para calcular.
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-3">
              <Card className="border-border/60">
                <CardContent className="p-4">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarClock className="h-3.5 w-3.5" />
                    Dias adicionais
                  </div>
                  <div className="mt-1 text-2xl font-semibold">{diasAdicionais}</div>
                  {vencAtual && novoVenc && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      {format(vencAtual, "dd/MM")} → {format(novoVenc, "dd/MM")}
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card className="border-border/60">
                <CardContent className="p-4">
                  <div className="text-xs text-muted-foreground">Diária</div>
                  <div className="mt-1 text-2xl font-semibold">
                    {formatBRL(diaria || 0)}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    mensalidade ÷ 30
                  </div>
                </CardContent>
              </Card>
            </div>

            <Button onClick={copiar} className="w-full" size="lg" disabled={!podeCalcular}>
              <Copy className="h-4 w-4" />
              Copiar resumo
            </Button>

            {isencaoAplicada && (
              <div className="flex gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-warning">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>
                  Isenção aplicada: menos de {ISENCAO_DIAS} dias adicionais — sem cobrança
                  proporcional.
                </span>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}