import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AlertTriangle, Copy, Info, Plus, ScrollText, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Header } from "@/components/Header";
import { CurrencyInput } from "@/components/CurrencyInput";
import { DateField } from "@/components/DateField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { calcularMultaAvancada, formatBRL, type SuspensaoTipo } from "@/lib/calc";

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

  // Suspensão
  const [tipoSuspensao, setTipoSuspensao] = React.useState<SuspensaoTipo>("nenhuma");

  // Pendências financeiras
  type Fatura = {
    id: string;
    descricao: string;
    valor: number;
    tipo: "original" | "atualizado";
  };

  // Estado independente por tipo de suspensão (não compartilha dados entre tipos)
  type DadosSuspensao = {
    modo: "meses" | "datas";
    mesesPausados: number;
    inicio?: Date;
    fim?: Date;
    faturaGerada: boolean;
    faturas: Fatura[];
  };
  const criarDadosVazios = (tipo: SuspensaoTipo): DadosSuspensao => ({
    modo: "meses",
    mesesPausados: 0,
    inicio: undefined,
    fim: undefined,
    // Inadimplência sempre lista faturas pendentes por padrão
    faturaGerada: tipo === "inadimplencia",
    faturas: [],
  });
  const [dadosPorTipo, setDadosPorTipo] = React.useState<Record<SuspensaoTipo, DadosSuspensao>>({
    nenhuma: criarDadosVazios("nenhuma"),
    temporaria: criarDadosVazios("temporaria"),
    inadimplencia: criarDadosVazios("inadimplencia"),
  });

  const dadosAtuais = dadosPorTipo[tipoSuspensao];
  const temSuspensao = tipoSuspensao !== "nenhuma";

  const patchDados = (patch: Partial<DadosSuspensao>) => {
    setDadosPorTipo((d) => ({ ...d, [tipoSuspensao]: { ...d[tipoSuspensao], ...patch } }));
  };

  const mostrarFaturas = dadosAtuais.faturaGerada;
  const faturasAtuais = dadosAtuais.faturas;
  const valorEmAberto = React.useMemo(
    () => (mostrarFaturas ? faturasAtuais.reduce((s, f) => s + (f.valor || 0), 0) : 0),
    [mostrarFaturas, faturasAtuais],
  );

  const addFatura = () =>
    patchDados({
      faturas: [
        ...faturasAtuais,
        { id: crypto.randomUUID(), descricao: "", valor: 0, tipo: "original" },
      ],
    });
  const updateFatura = (id: string, patch: Partial<Fatura>) =>
    patchDados({ faturas: faturasAtuais.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const removeFatura = (id: string) =>
    patchDados({ faturas: faturasAtuais.filter((x) => x.id !== id) });

  const result = React.useMemo(
    () =>
      calcularMultaAvancada({
        mensalidade,
        fidelidadeMeses: fidelidade,
        dataInstalacao: dataInst ?? null,
        mesesPausados:
          temSuspensao && dadosAtuais.modo === "meses" ? dadosAtuais.mesesPausados : 0,
        suspensaoInicio:
          temSuspensao && dadosAtuais.modo === "datas" ? dadosAtuais.inicio ?? null : null,
        suspensaoFim:
          temSuspensao && dadosAtuais.modo === "datas" ? dadosAtuais.fim ?? null : null,
        tipoSuspensao,
        valorEmAberto,
      }),
    [mensalidade, fidelidade, dataInst, dadosAtuais, tipoSuspensao, valorEmAberto],
  );

  const podeCalcular = mensalidade > 0 && !!dataInst;
  const tipoSuspensaoLabel: Record<SuspensaoTipo, string> = {
    nenhuma: "Sem suspensão",
    temporaria: "Suspensão temporária",
    inadimplencia: "Suspensão por inadimplência",
  };

  const copiar = async () => {
    if (!podeCalcular) return;
    const linhas = [
      "📋 Cálculo de multa de fidelidade",
      `Mensalidade: ${formatBRL(mensalidade)}`,
      `Instalação/Renovação: ${dataInst ? format(dataInst, "dd/MM/yyyy", { locale: ptBR }) : "-"} • Fidelidade ${fidelidade} meses`,
      `Tempo de contrato: ${result.tempoContratoMeses} meses`,
      ...(tipoSuspensao !== "nenhuma"
        ? [
            `Tempo pausado: ${result.mesesPausados} meses (${tipoSuspensaoLabel[tipoSuspensao]})`,
          ]
        : []),
      `Tempo restante de fidelidade: ${result.mesesRestantesFidelidade} meses`,
      "",
      `💰 Multa: ${formatBRL(result.multa)}`,
      "Fórmula: mensalidade × meses restantes × 30%",
      ...(mostrarFaturas && faturasAtuais.length > 0
        ? [
            "",
            "📄 Faturas pendentes:",
            ...faturasAtuais.map(
              (f) =>
                `• ${f.descricao || "Fatura"} — ${formatBRL(f.valor)} (${
                  f.tipo === "original" ? "valor original" : "atualizado pelo financeiro"
                })`,
            ),
            `Subtotal em aberto: ${formatBRL(result.valorEmAberto)}`,
          ]
        : []),
      `Total: ${formatBRL(result.total)}`,
      "",
      "ℹ️ Juros e mora são calculados pelo financeiro.",
    ];
    await navigator.clipboard.writeText(linhas.filter(Boolean).join("\n"));
    toast.success("Cálculo copiado!");
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Multa de Fidelidade</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Considera fidelidade, suspensões e mensalidades em aberto.
          </p>
        </div>

        {/* Alertas */}
        <div className="mb-6 space-y-3">
          <div className="flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-warning">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="font-semibold">Confira os períodos de suspensão</div>
              <div className="text-warning/90">
                O período suspenso não conta na fidelidade. Valide as datas no sistema antes de
                informar ao cliente.
              </div>
            </div>
          </div>
          {podeCalcular && result.fidelidadeVigente && (
            <div className="flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-warning">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <div className="font-semibold">Cliente com fidelidade vigente</div>
                <div className="text-warning/90">
                  Restam {result.mesesRestantesFidelidade} meses de fidelidade.
                </div>
              </div>
            </div>
          )}
          {valorEmAberto > 0 && (
            <div className="flex gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <div className="font-semibold">Cliente com pendências financeiras</div>
                <div>
                  Há {formatBRL(valorEmAberto)} em aberto. Juros e mora devem ser calculados pelo
                  financeiro.
                </div>
              </div>
            </div>
          )}
          <div className="flex gap-3 rounded-xl border border-border/60 bg-secondary/40 p-4 text-sm text-muted-foreground">
            <Info className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              Juros e mora são calculados <strong>somente pelo financeiro</strong>. Esta
              calculadora considera apenas multa proporcional + mensalidades em aberto informadas.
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

            </CardContent>
          </Card>

          <Card className="border-border/60" style={{ boxShadow: "var(--shadow-card)" }}>
            <CardHeader>
              <CardTitle className="text-base">Suspensão do contrato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">
                  Tipo de suspensão
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "nenhuma", label: "Nenhuma" },
                      { id: "temporaria", label: "Temporária" },
                      { id: "inadimplencia", label: "Inadimplência" },
                    ] as { id: SuspensaoTipo; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTipoSuspensao(opt.id)}
                      className={
                        "rounded-lg border px-3 py-2 text-sm font-medium transition-colors " +
                        (tipoSuspensao === opt.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/60 bg-card/40 text-muted-foreground hover:bg-card/70")
                      }
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Período suspenso pausa a fidelidade e não gera boletos.
                </p>
              </div>

              <>
                {temSuspensao && (
                  <div className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/40 px-3 py-2.5">
                    <div>
                      <Label htmlFor="modo-datas" className="text-sm">
                        Informar por datas
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Alterne para usar período em meses.
                      </p>
                    </div>
                    <Switch
                      id="modo-datas"
                      checked={dadosAtuais.modo === "datas"}
                      onCheckedChange={(v) => patchDados({ modo: v ? "datas" : "meses" })}
                    />
                  </div>
                )}

                {temSuspensao && (dadosAtuais.modo === "meses" ? (
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">
                        Meses pausados
                      </Label>
                      <Input
                        type="number"
                        min={0}
                        max={36}
                        value={dadosAtuais.mesesPausados || ""}
                        onChange={(e) => patchDados({ mesesPausados: Number(e.target.value) })}
                        placeholder="0"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-muted-foreground">
                          Início
                        </Label>
                        <DateField
                          value={dadosAtuais.inicio}
                          onChange={(d) => patchDados({ inicio: d })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-muted-foreground">Fim</Label>
                        <DateField
                          value={dadosAtuais.fim}
                          onChange={(d) => patchDados({ fim: d })}
                        />
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/40 px-3 py-2.5">
                    <div>
                      <Label htmlFor="fatura-gerada" className="text-sm">
                        Existe fatura já gerada?
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {tipoSuspensao === "inadimplencia"
                          ? "Inadimplência exige listar as faturas em aberto."
                          : tipoSuspensao === "temporaria"
                            ? "Ative para listar faturas pendentes deste período."
                            : "Ative para listar faturas já geradas em sistema."}
                      </p>
                    </div>
                    <Switch
                      id="fatura-gerada"
                      checked={dadosAtuais.faturaGerada}
                      onCheckedChange={(v) => patchDados({ faturaGerada: v })}
                    />
                  </div>

                  {dadosAtuais.faturaGerada && (
                    <div className="space-y-3 rounded-lg border border-border/60 bg-card/40 p-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-medium text-muted-foreground">
                          Faturas pendentes
                        </Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addFatura}
                          className="h-7 px-2 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Adicionar
                        </Button>
                      </div>

                      {faturasAtuais.length === 0 && (
                        <p className="text-[11px] text-muted-foreground">
                          Nenhuma fatura adicionada. Clique em “Adicionar” para informar cada
                          pendência.
                        </p>
                      )}

                      {faturasAtuais.map((f) => (
                        <div
                          key={f.id}
                          className="space-y-2 rounded-md border border-border/60 bg-background/60 p-2.5"
                        >
                          <div className="grid grid-cols-[1fr_auto] gap-2">
                            <Input
                              placeholder="Descrição (ex.: Fatura 01/2026)"
                              value={f.descricao}
                              onChange={(e) => updateFatura(f.id, { descricao: e.target.value })}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeFatura(f.id)}
                              aria-label="Remover fatura"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <CurrencyInput
                            value={f.valor}
                            onValueChange={(v) => updateFatura(f.id, { valor: v })}
                          />
                          <div className="grid grid-cols-2 gap-2">
                            {(
                              [
                                { id: "original", label: "Valor original do plano" },
                                { id: "atualizado", label: "Atualizado pelo financeiro" },
                              ] as { id: Fatura["tipo"]; label: string }[]
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateFatura(f.id, { tipo: opt.id })}
                                className={
                                  "rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors " +
                                  (f.tipo === opt.id
                                    ? "border-primary bg-primary/10 text-primary"
                                    : "border-border/60 bg-card/40 text-muted-foreground hover:bg-card/70")
                                }
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}

                      {faturasAtuais.length > 0 && (
                        <div className="flex items-center justify-between border-t border-border/60 pt-2 text-sm">
                          <span className="text-muted-foreground">Subtotal em aberto</span>
                          <span className="font-semibold">{formatBRL(valorEmAberto)}</span>
                        </div>
                      )}
                      <p className="text-[11px] text-muted-foreground">
                        Juros e mora são calculados pelo financeiro. Use “Atualizado” quando o
                        valor já vier com encargos do sistema financeiro.
                      </p>
                    </div>
                  )}
              </>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr,1fr]">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Resumo do contrato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-4 text-sm">
              <Row label="Tempo total do contrato" value={`${result.tempoContratoMeses} meses`} />
              {tipoSuspensao !== "nenhuma" && (
                <>
                  <Row label="Tempo pausado" value={`${result.mesesPausados} meses`} />
                  <Row label="Tipo da suspensão" value={tipoSuspensaoLabel[tipoSuspensao]} />
                </>
              )}
              <Row
                label="Tempo restante de fidelidade"
                value={`${result.mesesRestantesFidelidade} meses`}
              />
              <div className="my-2 border-t border-border/60" />
              <Row label="Mensalidade" value={formatBRL(mensalidade)} />
              <Row label="Percentual" value="30%" />
              <Row label="Valor em aberto" value={formatBRL(result.valorEmAberto)} />
              <div className="my-2 border-t border-border/60" />
              <Row label="Multa" value={formatBRL(podeCalcular ? result.multa : 0)} />
              <Row label="Total final" value={formatBRL(podeCalcular ? result.total : 0)} bold />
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
                  Valor Final
                </div>
                <div className="mt-2 text-4xl font-bold text-primary-foreground sm:text-5xl">
                  {formatBRL(podeCalcular ? result.total : 0)}
                </div>
                <p className="mt-2 text-xs text-primary-foreground/80">
                  Multa {formatBRL(result.multa)} + Em aberto {formatBRL(result.valorEmAberto)}
                </p>
                <p className="mt-1 text-[11px] text-primary-foreground/70">
                  {formatBRL(mensalidade)} × {result.mesesRestantesFidelidade} meses × 30%
                </p>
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
