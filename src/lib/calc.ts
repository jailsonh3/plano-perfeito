import { addDays, addMonths, differenceInCalendarDays, differenceInCalendarMonths } from "date-fns";

export const MONTHLY_DAYS = 30;
export const ISENCAO_DIAS = 5;

export const formatBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Parse a "R$ 1.234,56" or "1234,56" string into number (BRL). */
export function parseBRL(input: string): number {
  if (!input) return 0;
  const digits = input.replace(/\D/g, "");
  if (!digits) return 0;
  return Number(digits) / 100;
}

/** Format raw number-string typed in the input as BRL mask. */
export function maskBRL(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (!digits) return "";
  const value = Number(digits) / 100;
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
}

/** Diferença em dias usando mês comercial de 30 dias (ignora qualquer dia 31). */
export function diffDiasComerciais(inicio: Date, fim: Date): number {
  if (!inicio || !fim) return 0;
  const a = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  const b = new Date(fim.getFullYear(), fim.getMonth(), fim.getDate());
  if (b <= a) return 0;
  let count = 0;
  const cur = new Date(a);
  // Conta cada dia transcorrido entre `a` (exclusivo) e `b` (inclusivo),
  // pulando ocorrências do dia 31.
  while (cur < b) {
    cur.setDate(cur.getDate() + 1);
    if (cur.getDate() !== 31) count++;
  }
  return count;
}

export type ClienteTipo = "postpago" | "prepago";

export interface ProporcionalInput {
  tipo: ClienteTipo;
  valorAtual: number;
  valorNovo: number;
  dataMudanca: Date;
  proximoVencimento: Date;
  alterarVencimento?: boolean;
  novoVencimento?: Date | null;
  /** Há boleto já gerado/em aberto que deve ser pago integralmente. */
  boletoEmAberto?: boolean;
  /** Percentual de desconto ativo (0-100) aplicado sobre proporcional e boleto. */
  descontoPct?: number;
}

export interface ProporcionalResultado {
  diariaAntiga: number;
  diariaNova: number;
  diasNovoPlano: number;
  diasAntigoPlano: number;
  isencaoAplicada: boolean;
  valorAntigo: number;
  valorNovo: number;
  diasAdicionais: number;
  valorAdicional: number;
  /** Valor do boleto cheio (quando em aberto). */
  valorBoleto: number;
  /** Valor do desconto aplicado (R$) sobre (proporcional + adicional + boleto). */
  descontoValor: number;
  /** Subtotal antes do desconto. */
  subtotal: number;
  total: number;
  label: "Valor a Cobrar" | "Valor de Complemento";
}

export function calcularProporcional(input: ProporcionalInput): ProporcionalResultado {
  const {
    tipo,
    valorAtual,
    valorNovo,
    dataMudanca,
    proximoVencimento,
    boletoEmAberto = false,
    descontoPct = 0,
  } = input;

  // Ciclo real: do dia seguinte ao vencimento anterior (próximo - 1 mês)
  // até o próximo vencimento, inclusive. Suporta ciclos de 28/29/30/31.
  const vencimentoAnterior = addMonths(proximoVencimento, -1);
  const inicioCiclo = addDays(vencimentoAnterior, 1);
  const diasCiclo = Math.max(
    1,
    differenceInCalendarDays(proximoVencimento, inicioCiclo) + 1,
  );
  // Note: inicioCiclo é o primeiro dia do ciclo (inclusive).

  // Dias do plano novo: do dia da mudança (inclusivo) até o vencimento.
  const diasNovoRaw = differenceInCalendarDays(proximoVencimento, dataMudanca);
  const diasNovo = Math.min(diasCiclo, Math.max(0, diasNovoRaw));
  // Garantia do invariante: diasAntigo + diasNovo === diasCiclo.
  const diasAntigo = diasCiclo - diasNovo;

  const diariaAntiga = valorAtual / diasCiclo;
  const diariaNova = valorNovo / diasCiclo;

  const isencao = diasNovo < ISENCAO_DIAS;
  const valorNovoCobrar = isencao ? 0 : diasNovo * diariaNova;
  const valorAntigoCobrar = diasAntigo * diariaAntiga;

  // Dias adicionais quando muda também o vencimento.
  // Regra: conta do vencimento atual até 1 dia ANTES do novo vencimento.
  let diasAdicionais = 0;
  let valorAdicional = 0;
  if (input.alterarVencimento && input.novoVencimento) {
    diasAdicionais = Math.max(
      0,
      differenceInCalendarDays(input.novoVencimento, proximoVencimento),
    );
    const isencaoAdicional = diasAdicionais > 0 && diasAdicionais < ISENCAO_DIAS;
    valorAdicional = isencaoAdicional ? 0 : diasAdicionais * diariaNova;
  }

  // Boleto em aberto: valor integral (mensalidade atual). Não alterável.
  const valorBoleto = boletoEmAberto ? valorAtual : 0;

  let baseProporcional: number;
  let label: ProporcionalResultado["label"];
  if (tipo === "postpago") {
    baseProporcional = valorAntigoCobrar + valorNovoCobrar + valorAdicional;
    label = "Valor a Cobrar";
  } else {
    // Pré-pago: complemento = diferença até o vencimento (já pagou os dias antigos)
    const complementoBase = isencao ? 0 : diasNovo * (diariaNova - diariaAntiga);
    baseProporcional = Math.max(0, complementoBase) + valorAdicional;
    label = "Valor de Complemento";
  }

  const pct = Math.max(0, Math.min(100, descontoPct)) / 100;
  // Desconto aplica sobre proporcional + boleto em aberto
  const subtotal = baseProporcional + valorBoleto;
  const descontoValor = subtotal * pct;
  const total = Math.max(0, subtotal - descontoValor);

  const valorNovoFinal =
    tipo === "postpago"
      ? valorNovoCobrar
      : Math.max(0, isencao ? 0 : diasNovo * (diariaNova - diariaAntiga));

  return {
    diariaAntiga,
    diariaNova,
    diasNovoPlano: diasNovo,
    diasAntigoPlano: diasAntigo,
    isencaoAplicada: isencao,
    valorAntigo: valorAntigoCobrar,
    valorNovo: valorNovoFinal,
    diasAdicionais,
    valorAdicional,
    valorBoleto,
    descontoValor,
    subtotal,
    total,
    label,
  };
}

export interface MultaInput {
  mensalidade: number;
  mesesRestantes: number;
}

export function calcularMulta({ mensalidade, mesesRestantes }: MultaInput) {
  const multa = mensalidade * mesesRestantes * 0.3;
  return { multa };
}

export type SuspensaoTipo = "temporaria" | "inadimplencia" | "nenhuma";

export interface MultaAvancadaInput {
  mensalidade: number;
  /** Período total de fidelidade contratado (meses). */
  fidelidadeMeses: number;
  /** Data de instalação/renovação que iniciou a fidelidade. */
  dataInstalacao?: Date | null;
  /** Meses pausados por suspensão (informados manualmente). */
  mesesPausados?: number;
  /** Datas de início/fim da suspensão (alternativa aos meses pausados). */
  suspensaoInicio?: Date | null;
  suspensaoFim?: Date | null;
  tipoSuspensao?: SuspensaoTipo;
  /** Valor de mensalidades em aberto (somado ao total final). */
  valorEmAberto?: number;
}

export interface MultaAvancadaResultado {
  tempoContratoMeses: number;
  mesesPausados: number;
  mesesDecorridosLiquidos: number;
  mesesRestantesFidelidade: number;
  fidelidadeVigente: boolean;
  multa: number;
  valorEmAberto: number;
  total: number;
}

export function calcularMultaAvancada(input: MultaAvancadaInput): MultaAvancadaResultado {
  const {
    mensalidade,
    fidelidadeMeses,
    dataInstalacao,
    mesesPausados: mesesPausadosManual,
    suspensaoInicio,
    suspensaoFim,
    tipoSuspensao = "nenhuma",
    valorEmAberto = 0,
  } = input;

  // Tempo total do contrato (meses corridos desde a instalação).
  const tempoContratoMeses = dataInstalacao
    ? Math.floor(diffDiasComerciais(dataInstalacao, new Date()) / 30)
    : 0;

  // Meses pausados só entram no cálculo quando há suspensão selecionada.
  // Isso evita reaproveitar dados antigos ao trocar para "Nenhuma".
  let mesesPausados = 0;
  if (tipoSuspensao !== "nenhuma" && suspensaoInicio && suspensaoFim) {
    // Conta meses-calendário entre as datas (10/01 → 10/03 = 2 meses).
    mesesPausados = Math.max(0, differenceInCalendarMonths(suspensaoFim, suspensaoInicio));
  } else if (tipoSuspensao !== "nenhuma" && mesesPausadosManual && mesesPausadosManual > 0) {
    mesesPausados = Math.floor(mesesPausadosManual);
  }

  // Tempo efetivo na fidelidade desconta o período suspenso.
  const mesesDecorridosLiquidos = Math.max(0, tempoContratoMeses - mesesPausados);
  const mesesRestantesFidelidade = Math.max(0, fidelidadeMeses - mesesDecorridosLiquidos);
  const fidelidadeVigente = mesesRestantesFidelidade > 0;

  const multa = mensalidade * mesesRestantesFidelidade * 0.3;
  const total = multa + Math.max(0, valorEmAberto);

  return {
    tempoContratoMeses,
    mesesPausados,
    mesesDecorridosLiquidos,
    mesesRestantesFidelidade,
    fidelidadeVigente,
    multa,
    valorEmAberto: Math.max(0, valorEmAberto),
    total,
  };
}
