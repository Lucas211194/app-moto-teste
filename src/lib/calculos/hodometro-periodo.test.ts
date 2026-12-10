import { describe, expect, it } from "vitest";
import type { LeituraHodometro } from "@/types/dominio";
import { kmAtual, kmRodados, validarKm } from "./hodometro";
import { mesDe, normalizarPeriodo, semanaDe } from "./periodo";

const L = (data: string, km: number): LeituraHodometro => ({
  id: `${data}-${km}`,
  veiculoId: "v1",
  data,
  km,
  origem: "manual",
  refId: null,
});

describe("hodômetro", () => {
  const leituras = [L("2026-11-20", 21500), L("2026-12-02", 21800), L("2026-12-09", 22100)];

  it("kmAtual é a maior leitura", () => {
    expect(kmAtual(leituras)).toBe(22100);
    expect(kmAtual([])).toBeNull();
  });

  it("km rodados usa a última leitura antes do período", () => {
    expect(kmRodados(leituras, { inicio: "2026-12-01", fim: "2026-12-31" })).toEqual({
      km: 600,
      parcial: false,
    });
  });

  it("sem leitura anterior, conta só dentro do período e marca como parcial", () => {
    expect(kmRodados(leituras, { inicio: "2026-11-01", fim: "2026-12-31" })).toEqual({
      km: 600,
      parcial: true,
    });
  });

  it("período sem leituras", () => {
    expect(kmRodados(leituras, { inicio: "2027-01-01", fim: "2027-01-31" })).toBeNull();
  });

  it("validarKm", () => {
    expect(validarKm(22200, 22100)).toEqual({ ok: true });
    expect(validarKm(21000, 22100)).toEqual({ ok: false, motivo: "menor-que-atual", atual: 22100 });
    expect(validarKm(32100, 22100)).toEqual({
      ok: false,
      motivo: "salto-grande",
      diferenca: 10000,
    });
    expect(validarKm(-1, null)).toEqual({ ok: false, motivo: "negativo" });
  });
});

describe("períodos", () => {
  it("semana de segunda a domingo", () => {
    expect(semanaDe("2026-12-10")).toEqual({ inicio: "2026-12-07", fim: "2026-12-13" });
    expect(semanaDe("2026-12-13")).toEqual({ inicio: "2026-12-07", fim: "2026-12-13" });
  });

  it("mês calendário, incluindo fevereiro", () => {
    expect(mesDe("2026-12-10")).toEqual({ inicio: "2026-12-01", fim: "2026-12-31" });
    expect(mesDe("2028-02-15")).toEqual({ inicio: "2028-02-01", fim: "2028-02-29" });
  });

  it("normaliza datas invertidas", () => {
    expect(normalizarPeriodo("2026-12-31", "2026-12-01")).toEqual({
      inicio: "2026-12-01",
      fim: "2026-12-31",
    });
  });
});
