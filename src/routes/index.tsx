import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Copy,
  Sparkles,
  Wallet,
  Info as InfoIcon,
  AlertTriangle,
  FileText,
  Percent,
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
import {
  calcularProporcional,
  formatBRL,
  type ClienteTipo,
} from "@/lib/calc";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calculadora de Proporcional — Telecom Calc" },
      {
        name: "description",
        content:
          "Calcule valores proporcionais de upgrade/downgrade de planos e mudança de vencimento para clientes pré e pós-pagos.",
      },
      { property: "og:title", content: "Calculadora de Proporcional — Telecom Calc" },
      {
        property: "og:description",
        content: "Ferramenta para consultores de provedores de internet.",
      },
    ],
  }),
  component: ProporcionalPage,
});

function ProporcionalPage() {
  const [tipo, setTipo] = React.useState<ClienteTipo>("postpago");
  const [valorAtual, setValorAtual] = React.useState(0);
  const [valorNovo, setValorNovo] = React.useState(0);
  const [dataMudanca, setDataMudanca] = React.useState<Date | undefined>(new Date());
  const [proxVenc, setProxVenc] = React.useState<Date | undefined>();
  const [alterarVenc, setAlterarVenc] = React.useState(false);
  const [novoVenc, setNovoVenc] = React.useState<Date | undefined>();
  const [boletoAberto, setBoletoAberto] = React.useState(false);
  const [temDesconto, setTemDesconto] = React.useState(false);
  const [descontoPct, setDescontoPct] = React.useState<number>(0);

  const podeCalcular =
    valorAtual > 0 && valorNovo > 0 && dataMudanca && proxVenc &&
    (!alterarVenc || novoVenc);

  const resultado = React.useMemo(() => {
    if (!podeCalcular) return null;
    return calcularProporcional({
      tipo,
      valorAtual,
      valorNovo,
      dataMudanca: dataMudanca!,
      proximoVencimento: proxVenc!,
      alterarVencimento: alterarVenc,
      novoVencimento: alterarVenc ? novoVenc ?? null : null,
      boletoEmAberto: boletoAberto,
      descontoPct: temDesconto ? descontoPct : 0,
    });
  }, [
    tipo,
    valorAtual,
    valorNovo,
    dataMudanca,
    proxVenc,
    alterarVenc,
    novoVenc,
    boletoAberto,
    temDesconto,
    descontoPct,
    podeCalcular,
  ]);

  const copiar = async () => {
    if (!resultado || !dataMudanca || !proxVenc) return;
    const linhas = [
      "📋 Resumo da mudança de plano",
      `Tipo de cliente: ${tipo === "postpago" ? "Pós-pago (novo)" : "Pré-pago (antigo)"}`,
      `Plano atual: ${formatBRL(valorAtual)}`,
      `Novo plano: ${formatBRL(valorNovo)}`,
      `Data da mudança: ${format(dataMudanca, "dd/MM/yyyy", { locale: ptBR })}`,
      `Próximo vencimento: ${format(proxVenc, "dd/MM/yyyy", { locale: ptBR })}`,
      "",
    ];
    if (boletoAberto) {
      linhas.push(`🧾 Boleto em aberto (pagar integral): ${formatBRL(resultado.valorBoleto)}`);
    }
    if (tipo === "postpago") {
      linhas.push(
        `✅ Plano antigo (${resultado.diasAntigoPlano} dias): ${formatBRL(resultado.valorAntigo)}`,
      );
      linhas.push(
        resultado.isencaoAplicada
          ? `🎁 Plano novo (${resultado.diasNovoPlano} dias): ISENTO (<5 dias)`
          : `✅ Plano novo (${resultado.diasNovoPlano} dias): ${formatBRL(resultado.valorNovo)}`,
      );
    } else {
      linhas.push(
        resultado.isencaoAplicada
          ? `🎁 Complemento (${resultado.diasNovoPlano} dias): ISENTO (<5 dias)`
          : `✅ Complemento (${resultado.diasNovoPlano} dias): ${formatBRL(resultado.valorNovo)}`,
      );
    }
    if (alterarVenc && novoVenc) {
      linhas.push(
        `📅 Novo vencimento: ${format(novoVenc, "dd/MM/yyyy", { locale: ptBR })} (+${resultado.diasAdicionais} dias = ${formatBRL(resultado.valorAdicional)})`,
      );
    }
    if (temDesconto && descontoPct > 0) {
      linhas.push(`🏷️ Desconto ${descontoPct}%: -${formatBRL(resultado.descontoValor)}`);
    }
    linhas.push("", `💰 ${resultado.label}: ${formatBRL(resultado.total)}`);
    await navigator.clipboard.writeText(linhas.join("\n"));
    toast.success("Resumo copiado!", { description: "Cole no chat ou WhatsApp do cliente." });
  };

  const isPos = tipo === "postpago";

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Calculadora de Proporcional
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Mudança de plano, isenção e ajuste de vencimento.
          </p>
        </div>

        {/* Tipo de cliente */}
        <div className="mb-6 grid grid-cols-2 gap-3">
          <ModeCard
            active={isPos}
            onClick={() => setTipo("postpago")}
            color="postpaid"
            title="Pós-pago"
            subtitle="Cliente novo • fatura depois"
          />
          <ModeCard
            active={!isPos}
            onClick={() => setTipo("prepago")}
            color="prepaid"
            title="Pré-pago"
            subtitle="Cliente antigo • paga antes"
          />
        </div>

        {isPos && (
          <div className="mb-6 flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-warning">
            <FileText className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="font-semibold">Boletos já emitidos não podem ser alterados</div>
              <div className="text-warning/90">
                No pós-pago o sistema gera automaticamente o boleto do próximo mês. Valor e
                vencimento ficam <strong>vinculados à nota fiscal</strong> e não podem ser
                modificados — o cliente paga o boleto cheio e, se necessário, o proporcional dos
                dias adicionais.
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr,1fr]">
          {/* Form */}
          <Card
            className="border-border/60"
            style={{
              borderTopWidth: 3,
              borderTopColor: isPos ? "var(--postpaid)" : "var(--prepaid)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <CardHeader>
              <CardTitle className="text-base">Dados do cálculo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Valor do plano atual">
                  <CurrencyInput value={valorAtual} onValueChange={setValorAtual} />
                </Field>
                <Field label="Valor do novo plano">
                  <CurrencyInput value={valorNovo} onValueChange={setValorNovo} />
                </Field>
                <Field label="Data da mudança">
                  <DateField value={dataMudanca} onChange={setDataMudanca} />
                </Field>
                <Field label="Próximo vencimento">
                  <DateField value={proxVenc} onChange={setProxVenc} />
                </Field>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/40 px-3 py-2.5">
                <div>
                  <Label htmlFor="alt-venc" className="text-sm">
                    Também alterar vencimento
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Cobra os dias adicionais até a nova data.
                  </p>
                </div>
                <Switch id="alt-venc" checked={alterarVenc} onCheckedChange={setAlterarVenc} />
              </div>

              {alterarVenc && (
                <Field label="Nova data de vencimento">
                  <DateField value={novoVenc} onChange={setNovoVenc} />
                </Field>
              )}

              <div className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/40 px-3 py-2.5">
                <div>
                  <Label htmlFor="boleto" className="text-sm">
                    Existe boleto em aberto?
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Cliente deve pagar o boleto integral + proporcional dos dias adicionais.
                  </p>
                </div>
                <Switch id="boleto" checked={boletoAberto} onCheckedChange={setBoletoAberto} />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/40 px-3 py-2.5">
                <div>
                  <Label htmlFor="desc" className="text-sm">
                    Cliente possui desconto ativo?
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Aplica percentual sobre o valor proporcional e o boleto.
                  </p>
                </div>
                <Switch id="desc" checked={temDesconto} onCheckedChange={setTemDesconto} />
              </div>

              {temDesconto && (
                <div className="space-y-2">
                  <Field label="Desconto (%)">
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
                  </Field>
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
                      Lembre o cliente: o desconto também pode ser aplicado sobre o valor da
                      mensalidade do novo plano.
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resultado */}
          <div className="space-y-4">
            <Card
              className={cn("border-border/60 overflow-hidden")}
              style={{
                background: resultado
                  ? "var(--gradient-primary)"
                  : undefined,
                boxShadow: resultado ? "var(--shadow-glow)" : "var(--shadow-card)",
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary-foreground/80">
                  <Wallet className="h-4 w-4" />
                  {resultado?.label ?? (isPos ? "Valor a Cobrar" : "Valor de Complemento")}
                </div>
                <div className="mt-2 text-4xl font-bold text-primary-foreground sm:text-5xl">
                  {resultado ? formatBRL(resultado.total) : formatBRL(0)}
                </div>
                {!resultado && (
                  <p className="mt-2 text-xs text-primary-foreground/70">
                    Preencha os campos para calcular.
                  </p>
                )}
              </CardContent>
            </Card>

            {resultado && (
              <>
                {boletoAberto && (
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
                        {formatBRL(resultado.valorBoleto)}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <BreakdownCard
                    title={isPos ? "Plano antigo" : "Dias já pagos"}
                    days={resultado.diasAntigoPlano}
                    amount={isPos ? resultado.valorAntigo : 0}
                    showAmount={isPos}
                  />
                  <BreakdownCard
                    title={isPos ? "Plano novo" : "Complemento"}
                    days={resultado.diasNovoPlano}
                    amount={resultado.valorNovo}
                    isento={resultado.isencaoAplicada}
                  />
                </div>

                {alterarVenc && novoVenc && (
                  <Card className="border-border/60">
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <div className="text-xs text-muted-foreground">Dias adicionais</div>
                        <div className="text-sm font-medium">
                          +{resultado.diasAdicionais} dias até {format(novoVenc, "dd/MM/yyyy")}
                        </div>
                      </div>
                      <div className="text-base font-semibold text-primary">
                        {formatBRL(resultado.valorAdicional)}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {temDesconto && descontoPct > 0 && resultado.descontoValor > 0 && (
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
                        -{formatBRL(resultado.descontoValor)}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {resultado.isencaoAplicada && (
                  <div className="flex gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-warning">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>
                      Isenção aplicada: menos de 5 dias no novo plano — sem cobrança proporcional.
                    </span>
                  </div>
                )}

                {!isPos && (
                  <div className="flex gap-2 rounded-lg border border-border/60 bg-secondary/40 p-3 text-xs text-muted-foreground">
                    <InfoIcon className="h-4 w-4 shrink-0 text-prepaid" />
                    <span>
                      Pré-pago: o cliente já pagou o ciclo. O complemento é a diferença até o
                      vencimento.
                    </span>
                  </div>
                )}

                <Button onClick={copiar} className="w-full" size="lg">
                  <Copy className="h-4 w-4" />
                  Copiar resumo
                </Button>
              </>
            )}

            {!resultado && (
              <div className="flex gap-2 rounded-lg border border-border/60 bg-card/40 p-3 text-xs text-muted-foreground">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Os resultados aparecem aqui após preencher todos os campos.</span>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function ModeCard({
  active,
  onClick,
  color,
  title,
  subtitle,
}: {
  active: boolean;
  onClick: () => void;
  color: "postpaid" | "prepaid";
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden rounded-xl border p-4 text-left transition-all",
        active
          ? "border-transparent shadow-[var(--shadow-card)]"
          : "border-border/60 bg-card/40 hover:bg-card/70",
      )}
      style={
        active
          ? {
              background: `color-mix(in oklab, var(--${color}) 18%, var(--card))`,
              borderColor: `var(--${color})`,
            }
          : undefined
      }
    >
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: `var(--${color})` }}
        />
        <div className="text-sm font-semibold">{title}</div>
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{subtitle}</div>
    </button>
  );
}

function BreakdownCard({
  title,
  days,
  amount,
  isento,
  showAmount = true,
}: {
  title: string;
  days: number;
  amount: number;
  isento?: boolean;
  showAmount?: boolean;
}) {
  return (
    <Card className="border-border/60">
      <CardContent className="p-4">
        <div className="text-xs text-muted-foreground">{title}</div>
        <div className="mt-1 text-sm font-medium">{days} dias</div>
        {showAmount && (
          <div className="mt-2 text-base font-semibold text-foreground">
            {isento ? (
              <span className="text-success">Isento</span>
            ) : (
              formatBRL(amount)
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
