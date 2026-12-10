import { describe, expect, it } from "vitest";
import type { Abastecimento } from "@/types/dominio";
import { autonomiaRestante, estimarAutonomia } from "./autonomia";

function ab(
  id: string,
  km: number,
  litros: number,
  tanqueCheio = true,
  data = "2026-01-01",
): Abastecimento {
  return {
    id,
    veiculoId: "v",
    data,
    km,
    litros,
    valorTotal: null,
    precoLitro: null,
    tanqueCheio,
    posto: null,
  };
}

describe("autonomiaRestante", () => {
  it("tanque cheio e nada rodado = capacidade × média", () => {
    expect(autonomiaRestante({ capacidade: 13, kmDesdeCheio: 0, mediaKml: 30 })).toEqual({
      km: 390,
      litros: 13,
      fracao: 1,
    });
  });

  it("desconta o que foi rodado", () => {
    const r = autonomiaRestante({ capacidade: 13, kmDesdeCheio: 150, mediaKml: 30 });
    expect(r).toEqual({ km: 240, litros: 8, fracao: 8 / 13 });
  });

  it("parciais somam, mas o tanque não passa da capacidade", () => {
    expect(
      autonomiaRestante({ capacidade: 13, kmDesdeCheio: 300, mediaKml: 30, litrosParciais: 5 })
        ?.litros,
    ).toBe(8);
    expect(
      autonomiaRestante({ capacidade: 13, kmDesdeCheio: 30, mediaKml: 30, litrosParciais: 5 })
        ?.fracao,
    ).toBe(1);
  });

  it("nunca fica negativo", () => {
    expect(autonomiaRestante({ capacidade: 13, kmDesdeCheio: 900, mediaKml: 30 })).toEqual({
      km: 0,
      litros: 0,
      fracao: 0,
    });
  });

  it("dados inválidos → null", () => {
    expect(autonomiaRestante({ capacidade: 0, kmDesdeCheio: 0, mediaKml: 30 })).toBeNull();
    expect(autonomiaRestante({ capacidade: 13, kmDesdeCheio: 0, mediaKml: 0 })).toBeNull();
    expect(autonomiaRestante({ capacidade: 13, kmDesdeCheio: -5, mediaKml: 30 })).toBeNull();
    expect(autonomiaRestante({ capacidade: Number.NaN, kmDesdeCheio: 0, mediaKml: 30 })).toBeNull();
  });
});

describe("estimarAutonomia", () => {
  // 1000 → 1300 km com 10 L = 30 km/l
  const historico = [ab("a", 1000, 12), ab("b", 1300, 10)];

  it("usa a média medida e o km atual do hodômetro", () => {
    expect(estimarAutonomia(historico, 1450, 13)).toEqual({ km: 240, litros: 8, fracao: 8 / 13 });
  });

  it("parcial depois do último cheio entra na conta", () => {
    const r = estimarAutonomia([...historico, ab("c", 1400, 3, false)], 1450, 13);
    expect(r?.litros).toBe(11);
  });

  it("sem capacidade, sem média ou sem tanque cheio → null", () => {
    expect(estimarAutonomia(historico, 1450, null)).toBeNull();
    expect(estimarAutonomia([ab("a", 1000, 12)], 1100, 13)).toBeNull();
    expect(estimarAutonomia([], 1100, 13)).toBeNull();
  });
});
