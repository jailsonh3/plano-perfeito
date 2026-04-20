import { differenceInCalendarDays } from "date-fns";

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

export type ClienteTipo = "postpago" | "prepago";

export interface ProporcionalInput {
  tipo: ClienteTipo;
  valorAtual: number;
  valorNovo: number;
  dataMudanca: Date;
  proximoVencimento: Date;
  alterarVencimento?: boolean;
  novoVencimento?: Date | null;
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
  total: number;
  label: "Valor a Cobrar" | "Valor de Complemento";
}

export function calcularProporcional(input: ProporcionalInput): ProporcionalResultado {
  const { tipo, valorAtual, valorNovo, dataMudanca, proximoVencimento } = input;
  const diariaAntiga = valorAtual / MONTHLY_DAYS;
  const diariaNova = valorNovo / MONTHLY_DAYS;

  // Dias restantes do ciclo do plano novo (do dia da mudança até o vencimento)
  const diasNovo = Math.max(0, differenceInCalendarDays(proximoVencimento, dataMudanca));

  // Dias já consumidos do ciclo antigo: assume ciclo de 30 dias terminando no vencimento
  const inicioCiclo = new Date(proximoVencimento);
  inicioCiclo.setDate(inicioCiclo.getDate() - MONTHLY_DAYS);
  const diasAntigo = Math.max(0, differenceInCalendarDays(dataMudanca, inicioCiclo));

  const isencao = diasNovo < ISENCAO_DIAS;
  const valorNovoCobrar = isencao ? 0 : diasNovo * diariaNova;
  const valorAntigoCobrar = diasAntigo * diariaAntiga;

  // Dias adicionais quando muda também o vencimento
  let diasAdicionais = 0;
  let valorAdicional = 0;
  if (input.alterarVencimento && input.novoVencimento) {
    diasAdicionais = Math.max(
      0,
      differenceInCalendarDays(input.novoVencimento, proximoVencimento),
    );
    valorAdicional = diasAdicionais * diariaNova;
  }

  if (tipo === "postpago") {
    const total = valorAntigoCobrar + valorNovoCobrar + valorAdicional;
    return {
      diariaAntiga,
      diariaNova,
      diasNovoPlano: diasNovo,
      diasAntigoPlano: diasAntigo,
      isencaoAplicada: isencao,
      valorAntigo: valorAntigoCobrar,
      valorNovo: valorNovoCobrar,
      diasAdicionais,
      valorAdicional,
      total,
      label: "Valor a Cobrar",
    };
  }

  // Pré-pago: complemento = diferença até o vencimento (já pagou os dias antigos)
  const complementoBase = isencao ? 0 : diasNovo * (diariaNova - diariaAntiga);
  const total = Math.max(0, complementoBase) + valorAdicional;
  return {
    diariaAntiga,
    diariaNova,
    diasNovoPlano: diasNovo,
    diasAntigoPlano: diasAntigo,
    isencaoAplicada: isencao,
    valorAntigo: valorAntigoCobrar,
    valorNovo: Math.max(0, complementoBase),
    diasAdicionais,
    valorAdicional,
    total,
    label: "Valor de Complemento",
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
