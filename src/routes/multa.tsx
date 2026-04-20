import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { differenceInCalendarMonths, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AlertTriangle, Copy, ScrollText } from "lucide-react";
import { toast } from "sonner";

import { Header } from "@/components/Header";
import { CurrencyInput } from "@/components/CurrencyInput";
import { DateField } from "@/components/DateField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { calcularMulta, formatBRL } from "@/lib/calc";

export const Route = createFileRoute("/multa")({
  head: () => ({
    meta: [
      { title: "Calculadora de Multa de Fidelidade — Telecom Calc" },
      {
        name: "description",
        content: "Calcule a multa rescisória proporcional aos meses restantes de fidelidade.",
      },
      { property: "og:title", content: "Calculadora de Multa de Fidelidade" },
      { property: "og:description", content: "Multa = mensalidade × meses restantes × 30%." },
    ],
  }),
  component: MultaPage,
});

function MultaPage() {
  const [mensalidade, setMensalidade] = React.useState(0);
  const [fidelidade, setFidelidade] = React.useState<12 | 24>(12);
  const [dataInst, setDataInst] = React.useState<Date | undefined>();
  const [manual, setManual] = React.useState(false);
  const [mesesManual, setMesesManual] = React.useState<number>(0);

  const mesesRestantes = React.useMemo(() => {
    if (manual) return Math.max(0, mesesManual);
    if (!dataInst) return 0;
    const passados = differenceInCalendarMonths(new Date(), dataInst);
    return Math.max(0, fidelidade - passados);
  }, [manual, mesesManual, dataInst, fidelidade]);

  const podeCalcular = mensalidade > 0 && mesesRestantes > 0;
  const { multa } = calcularMulta({ mensalidade, mesesRestantes });

  const copiar = async () => {
    if (!podeCalcular) return;
    const linhas = [
      "📋 Cálculo de multa de fidelidade",
      `Mensalidade: ${formatBRL(mensalidade)}`,
      `Meses restantes: ${mesesRestantes}`,
      manual
        ? "(meses informados manualmente)"
        : `Instalação/Renovação: ${dataInst ? format(dataInst, "dd/MM/yyyy", { locale: ptBR }) : "-"} • Fidelidade ${fidelidade} meses`,
      "",
      `💰 Multa: ${formatBRL(multa)}`,
      "Fórmula: mensalidade × meses restantes × 30%",
    ];
    await navigator.clipboard.writeText(linhas.join("\n"));
    toast.success("Cálculo copiado!");
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Multa de Fidelidade</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cálculo proporcional sobre os meses restantes de contrato.
          </p>
        </div>

        {/* Alerta amarelo permanente */}
        <div className="mb-6 flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-warning">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <div className="font-semibold">Atenção</div>
            <div className="text-warning/90">
              Verifique se o cliente possui atualizações de plano recentes que renovaram a
              fidelidade automaticamente.
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr,1fr]">
          <Card className="border-border/60" style={{ boxShadow: "var(--shadow-card)" }}>
            <CardHeader>
              <CardTitle className="text-base">Dados do contrato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">
                  Mensalidade do plano
                </Label>
                <CurrencyInput value={mensalidade} onValueChange={setMensalidade} />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/40 px-3 py-2.5">
                <div>
                  <Label htmlFor="manual" className="text-sm">Informar meses manualmente</Label>
                  <p className="text-xs text-muted-foreground">
                    Use quando souber direto os meses restantes.
                  </p>
                </div>
                <Switch id="manual" checked={manual} onCheckedChange={setManual} />
              </div>

              {manual ? (
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Meses restantes de fidelidade
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    max={36}
                    value={mesesManual || ""}
                    onChange={(e) => setMesesManual(Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">
                      Data de instalação / renovação
                    </Label>
                    <DateField value={dataInst} onChange={setDataInst} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">
                      Período de fidelidade
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      {[12, 24].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setFidelidade(m as 12 | 24)}
                          className={
                            "rounded-lg border px-3 py-2 text-sm font-medium transition-colors " +
                            (fidelidade === m
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border/60 bg-card/40 text-muted-foreground hover:bg-card/70")
                          }
                        >
                          {m} meses
                        </button>
                      ))}
                    </div>
                  </div>
                </>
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
                  <ScrollText className="h-4 w-4" />
                  Valor da Multa
                </div>
                <div className="mt-2 text-4xl font-bold text-primary-foreground sm:text-5xl">
                  {formatBRL(podeCalcular ? multa : 0)}
                </div>
                <p className="mt-2 text-xs text-primary-foreground/80">
                  {formatBRL(mensalidade)} × {mesesRestantes} meses × 30%
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardContent className="space-y-2 p-4 text-sm">
                <Row label="Mensalidade" value={formatBRL(mensalidade)} />
                <Row label="Meses restantes" value={`${mesesRestantes} meses`} />
                <Row label="Percentual" value="30%" />
                <div className="my-2 border-t border-border/60" />
                <Row label="Multa total" value={formatBRL(podeCalcular ? multa : 0)} bold />
              </CardContent>
            </Card>

            <Button onClick={copiar} className="w-full" size="lg" disabled={!podeCalcular}>
              <Copy className="h-4 w-4" />
              Copiar cálculo
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={bold ? "text-base font-semibold text-foreground" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}
