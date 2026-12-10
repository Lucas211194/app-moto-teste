import { describe, expect, it } from "vitest";
import type { Abastecimento } from "@/types/dominio";
import { calcularConsumo, completarValores, mediaSimples, resumirPeriodo } from "./consumo";

let seq = 0;
function ab(p: Partial<Abastecimento> & Pick<Abastecimento, "km" | "litros">): Abastecimento {
  seq += 1;
  return {
    id: `a${seq}`,
    veiculoId: "v1",
    data: "2026-12-01",
    valorTotal: null,
    precoLitro: null,
    tanqueCheio: true,
    posto: null,
    ...p,
  };
}

describe("calcularConsumo (tanque cheio a tanque cheio)", () => {
  it("não calcula com um único abastecimento", () => {
    const r = calcularConsumo([ab({ km: 22000, litros: 12 })]);
    expect(r.media).toBeNull();
    expect(r.porAbastecimento.size).toBe(0);
  });

  it("calcula entre dois tanques cheios", () => {
    const b = ab({ km: 22330, litros: 9.5 });
    const r = calcularConsumo([ab({ km: 22000, litros: 12 }), b]);
    expect(r.porAbastecimento.get(b.id)).toBeCloseTo(330 / 9.5);
    expect(r.media).toBeCloseTo(330 / 9.5);
  });

  it("soma os litros dos parciais no trecho", () => {
    const fim = ab({ km: 22400, litros: 6 });
    const r = calcularConsumo([
      ab({ km: 22000, litros: 12 }),
      ab({ km: 22200, litros: 5, tanqueCheio: false }),
      fim,
    ]);
    expect(r.porAbastecimento.get(fim.id)).toBeCloseTo(400 / 11);
  });

  it("ignora parciais antes do primeiro tanque cheio e aceita a lista fora de ordem", () => {
    const fim = ab({ km: 22300, litros: 10 });
    const r = calcularConsumo([
      fim,
      ab({ km: 21900, litros: 3, tanqueCheio: false }),
      ab({ km: 22000, litros: 12 }),
    ]);
    expect(r.porAbastecimento.get(fim.id)).toBeCloseTo(30);
    expect(r.kmMedidos).toBe(300);
  });

  it("média geral pondera os trechos (não é média das médias)", () => {
    const r = calcularConsumo([
      ab({ km: 0, litros: 10 }),
      ab({ km: 300, litros: 10 }), // 30 km/l
      ab({ km: 400, litros: 5 }), // 20 km/l
    ]);
    expect(r.media).toBeCloseTo(400 / 15);
  });
});

describe("resumirPeriodo", () => {
  const lista = [
    ab({ data: "2026-11-28", km: 22000, litros: 12, valorTotal: 72 }),
    ab({ data: "2026-12-05", km: 22330, litros: 10, valorTotal: 62 }),
    ab({ data: "2026-12-12", km: 22630, litros: 10, valorTotal: 61 }),
  ];

  it("soma valores e litros só do período e usa o trecho que começou antes", () => {
    const r = resumirPeriodo(lista, { inicio: "2026-12-01", fim: "2026-12-31" });
    expect(r.quantidade).toBe(2);
    expect(r.totalPago).toBeCloseTo(123);
    expect(r.litros).toBeCloseTo(20);
    expect(r.precoMedio).toBeCloseTo(6.15);
    expect(r.media).toBeCloseTo(630 / 20);
    expect(r.custoPorKm).toBeCloseTo(6.15 / (630 / 20));
  });

  it("período vazio não quebra", () => {
    const r = resumirPeriodo(lista, { inicio: "2027-01-01", fim: "2027-01-31" });
    expect(r).toMatchObject({ quantidade: 0, totalPago: 0, precoMedio: null, media: null });
  });
});

describe("utilitários", () => {
  it("mediaSimples", () => {
    expect(mediaSimples(310, 9.5)).toBeCloseTo(32.63, 2);
    expect(mediaSimples(0, 9)).toBeNull();
  });

  it("completarValores calcula o terceiro valor", () => {
    expect(completarValores({ litros: 10, valorTotal: 62 }).precoLitro).toBe(6.2);
    expect(completarValores({ litros: 9.5, precoLitro: 6.2 }).valorTotal).toBe(58.9);
    expect(completarValores({ valorTotal: 62, precoLitro: 6.2 }).litros).toBe(10);
  });
});
