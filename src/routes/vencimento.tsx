import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { differenceInCalendarDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  CalendarClock,
  Copy,
  Sparkles,
  Wallet,
  FileText,
  Percent,
  Info as InfoIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Header } from "@/components/Header";
import { CurrencyInput } from "@/components/CurrencyInput";
import { DateField } from "@/components/DateField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { formatBRL, ISENCAO_DIAS, MONTHLY_DAYS, type ClienteTipo } from "@/lib/calc";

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
  const [tipo, setTipo] = React.useState<ClienteTipo>("postpago");
  const [mensalidade, setMensalidade] = React.useState(0);
  const [vencAtual, setVencAtual] = React.useState<Date | undefined>();
  const [novoVenc, setNovoVenc] = React.useState<Date | undefined>();
  const [boletoAberto, setBoletoAberto] = React.useState(false);
  const [temDesconto, setTemDesconto] = React.useState(false);
  const [descontoPct, setDescontoPct] = React.useState<number>(0);

  const diaria = mensalidade / MONTHLY_DAYS;
  const diasAdicionais =
    vencAtual && novoVenc
      ? Math.max(0, differenceInCalendarDays(novoVenc, vencAtual))
      : 0;
  const isencaoAplicada = diasAdicionais > 0 && diasAdicionais < ISENCAO_DIAS;
  const proporcional = isencaoAplicada ? 0 : diasAdicionais * diaria;
  const valorBoleto = boletoAberto ? mensalidade : 0;
  const subtotal = proporcional + valorBoleto;
  const pct = temDesconto ? Math.max(0, Math.min(100, descontoPct)) / 100 : 0;
  const descontoValor = subtotal * pct;
  const total = Math.max(0, subtotal - descontoValor);
  const podeCalcular = mensalidade > 0 && vencAtual && novoVenc && diasAdicionais > 0;
  const isPos = tipo === "postpago";

  const copiar = async () => {
    if (!podeCalcular || !vencAtual || !novoVenc) return;
    const linhas = [
      "📋 Mudança de data de vencimento",
      `Tipo: ${isPos ? "Pós-pago" : "Pré-pago"}`,
      `Mensalidade: ${formatBRL(mensalidade)}`,
      `Vencimento atual: ${format(vencAtual, "dd/MM/yyyy", { locale: ptBR })}`,
      `Novo vencimento: ${format(novoVenc, "dd/MM/yyyy", { locale: ptBR })}`,
      "",
      `📅 Dias adicionais: ${diasAdicionais}`,
      `🧮 Diária: ${formatBRL(diaria)} (mensalidade ÷ 30)`,
      "",
    ];
    if (boletoAberto) {
      linhas.push(`🧾 Boleto em aberto (integral): ${formatBRL(valorBoleto)}`);
    }
    linhas.push(
      isencaoAplicada
        ? `🎁 Proporcional: ISENTO (menos de ${ISENCAO_DIAS} dias)`
        : `✅ Proporcional: ${formatBRL(proporcional)}`,
    );
    if (temDesconto && descontoPct > 0) {
      linhas.push(`🏷️ Desconto ${descontoPct}%: -${formatBRL(descontoValor)}`);
    }
    linhas.push("", `💰 Total: ${formatBRL(total)}`);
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

        <div className="mb-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTipo("postpago")}
            className={cn(
              "rounded-xl border p-3 text-left text-sm transition-all",
              isPos
                ? "border-transparent shadow-[var(--shadow-card)]"
                : "border-border/60 bg-card/40 hover:bg-card/70",
            )}
            style={
              isPos
                ? {
                    background: "color-mix(in oklab, var(--postpaid) 18%, var(--card))",
                    borderColor: "var(--postpaid)",
                  }
                : undefined
            }
          >
            <div className="font-semibold">Pós-pago</div>
            <div className="text-xs text-muted-foreground">Fatura depois</div>
          </button>
          <button
            type="button"
            onClick={() => setTipo("prepago")}
            className={cn(
              "rounded-xl border p-3 text-left text-sm transition-all",
              !isPos
                ? "border-transparent shadow-[var(--shadow-card)]"
                : "border-border/60 bg-card/40 hover:bg-card/70",
            )}
            style={
              !isPos
                ? {
                    background: "color-mix(in oklab, var(--prepaid) 18%, var(--card))",
                    borderColor: "var(--prepaid)",
                  }
                : undefined
            }
          >
            <div className="font-semibold">Pré-pago</div>
            <div className="text-xs text-muted-foreground">Paga antes</div>
          </button>
        </div>

        {isPos && (
          <div className="mb-6 flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-warning">
            <FileText className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="font-semibold">Boletos emitidos não podem ser alterados</div>
              <div className="text-warning/90">
                Valor e vencimento de boletos já gerados ficam vinculados à nota fiscal.
              </div>
            </div>
          </div>
        )}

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

              <div className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/40 px-3 py-2.5">
                <div>
                  <Label htmlFor="v-boleto" className="text-sm">
                    Existe boleto em aberto?
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Cliente paga boleto integral + proporcional.
                  </p>
                </div>
                <Switch id="v-boleto" checked={boletoAberto} onCheckedChange={setBoletoAberto} />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/40 px-3 py-2.5">
                <div>
                  <Label htmlFor="v-desc" className="text-sm">
                    Cliente possui desconto ativo?
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Aplica percentual sobre proporcional e boleto.
                  </p>
                </div>
                <Switch id="v-desc" checked={temDesconto} onCheckedChange={setTemDesconto} />
              </div>

              {temDesconto && (
                <div className="space-y-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">
                      Desconto (%)
                    </Label>
                    <div className="relative">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={descontoPct || ""}
                        onChange={(e) => setDescontoPct(Number(e.target.value))}
                        placeholder="0"
                      />
                      <Percent className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[10, 15, 20, 30].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setDescontoPct(p)}
                        className={cn(
                          "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                          descontoPct === p
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border/60 bg-card/40 text-muted-foreground hover:bg-card/70",
                        )}
                      >
                        {p}%
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 rounded-lg border border-primary/30 bg-primary/5 p-2.5 text-xs text-muted-foreground">
                    <InfoIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>
                      Lembre o cliente: o desconto também pode ser aplicado sobre a mensalidade.
                    </span>
                  </div>
                </div>
              )}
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
                  Total a Cobrar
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

            {podeCalcular && boletoAberto && (
              <Card className="border-warning/40 bg-warning/5">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-start gap-2">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                    <div>
                      <div className="text-xs text-muted-foreground">Boleto em aberto</div>
                      <div className="text-sm font-medium">Pagar integral (NF vinculada)</div>
                    </div>
                  </div>
                  <div className="text-base font-semibold text-warning">
                    {formatBRL(valorBoleto)}
                  </div>
                </CardContent>
              </Card>
            )}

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
                  <div className="text-xs text-muted-foreground">Proporcional</div>
                  <div className="mt-1 text-2xl font-semibold">
                    {isencaoAplicada ? (
                      <span className="text-success">Isento</span>
                    ) : (
                      formatBRL(proporcional || 0)
                    )}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    diária {formatBRL(diaria || 0)}
                  </div>
                </CardContent>
              </Card>
            </div>

            {podeCalcular && temDesconto && descontoPct > 0 && descontoValor > 0 && (
              <Card className="border-success/40 bg-success/5">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-start gap-2">
                    <Percent className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <div>
                      <div className="text-xs text-muted-foreground">Desconto aplicado</div>
                      <div className="text-sm font-medium">{descontoPct}% sobre subtotal</div>
                    </div>
                  </div>
                  <div className="text-base font-semibold text-success">
                    -{formatBRL(descontoValor)}
                  </div>
                </CardContent>
              </Card>
            )}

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