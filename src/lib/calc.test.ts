import { describe, it, expect } from "vitest";
import { calcularProporcional } from "./calc";

const d = (s: string) => {
  const [y, m, day] = s.split("-").map(Number);
  return new Date(y, m - 1, day);
};

describe("calcularProporcional - invariante diasAntigo + diasNovo = diasCiclo", () => {
  it("cenário do bug: 08/06 → 25/06 (ciclo 30d)", () => {
    const r = calcularProporcional({
      tipo: "postpago",
      valorAtual: 99.9,
      valorNovo: 149.9,
      dataMudanca: d("2026-06-08"),
      proximoVencimento: d("2026-06-25"),
    });
    expect(r.diasNovoPlano).toBe(17);
    expect(r.diasAntigoPlano).toBe(13);
    expect(r.diasNovoPlano + r.diasAntigoPlano).toBe(30);
  });

  it("mudança no primeiro dia do ciclo (30 dias antes do venc)", () => {
    const r = calcularProporcional({
      tipo: "postpago",
      valorAtual: 100,
      valorNovo: 200,
      dataMudanca: d("2026-05-26"),
      proximoVencimento: d("2026-06-25"),
    });
    expect(r.diasNovoPlano + r.diasAntigoPlano).toBe(30);
    expect(r.diasNovoPlano).toBe(30);
    expect(r.diasAntigoPlano).toBe(0);
  });

  it("mudança no último dia do ciclo", () => {
    const r = calcularProporcional({
      tipo: "postpago",
      valorAtual: 100,
      valorNovo: 200,
      dataMudanca: d("2026-06-25"),
      proximoVencimento: d("2026-06-25"),
    });
    expect(r.diasNovoPlano).toBe(0);
    expect(r.diasAntigoPlano).toBe(30);
  });

  it("invariante mantido em fevereiro (28 dias entre 28/01→28/02)", () => {
    const r = calcularProporcional({
      tipo: "postpago",
      valorAtual: 100,
      valorNovo: 200,
      dataMudanca: d("2026-02-20"),
      proximoVencimento: d("2026-02-28"),
    });
    expect(r.diasNovoPlano + r.diasAntigoPlano).toBe(30);
    expect(r.diasNovoPlano).toBe(8);
    expect(r.diasAntigoPlano).toBe(22);
  });

  it("invariante mantido em fevereiro bissexto", () => {
    const r = calcularProporcional({
      tipo: "postpago",
      valorAtual: 100,
      valorNovo: 200,
      dataMudanca: d("2024-02-10"),
      proximoVencimento: d("2024-02-29"),
    });
    expect(r.diasNovoPlano + r.diasAntigoPlano).toBe(30);
  });

  it("mês de 31 dias: invariante 30 mantido (sem perder dia 31)", () => {
    const r = calcularProporcional({
      tipo: "postpago",
      valorAtual: 100,
      valorNovo: 200,
      dataMudanca: d("2026-05-10"),
      proximoVencimento: d("2026-06-08"),
    });
    // Bug original: diffDiasComerciais pulava 31/05. Agora soma = 30.
    expect(r.diasNovoPlano + r.diasAntigoPlano).toBe(30);
    expect(r.diasNovoPlano).toBe(29);
  });

  it("boleto em aberto soma integral + proporcional", () => {
    const sem = calcularProporcional({
      tipo: "postpago",
      valorAtual: 99.9,
      valorNovo: 149.9,
      dataMudanca: d("2026-06-08"),
      proximoVencimento: d("2026-06-25"),
      boletoEmAberto: false,
    });
    const com = calcularProporcional({
      tipo: "postpago",
      valorAtual: 99.9,
      valorNovo: 149.9,
      dataMudanca: d("2026-06-08"),
      proximoVencimento: d("2026-06-25"),
      boletoEmAberto: true,
    });
    expect(com.valorBoleto).toBeCloseTo(99.9, 2);
    expect(com.total).toBeCloseTo(sem.total + 99.9, 2);
  });

  it("pré-pago gera apenas complemento (diferença * dias novos)", () => {
    const r = calcularProporcional({
      tipo: "prepago",
      valorAtual: 99.9,
      valorNovo: 149.9,
      dataMudanca: d("2026-06-08"),
      proximoVencimento: d("2026-06-25"),
    });
    const diasCiclo = r.diasNovoPlano + r.diasAntigoPlano;
    const diaria = (149.9 - 99.9) / diasCiclo;
    expect(r.total).toBeCloseTo(diaria * r.diasNovoPlano, 2);
  });
});
