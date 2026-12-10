import { describe, expect, it } from "vitest";
import { montarTrechos, planejarViagem } from "./planejar";

// Classic 350: ~35 km/l, 13 L → 1 tanque até a reserva (15 %) ≈ 386 km
const moto = { consumoKml: 35, capacidadeL: 13 };

describe("planejarViagem", () => {
  it("viagem curta: um tanque basta, sem paradas para abastecer", () => {
    const p = planejarViagem({
      ...moto,
      trechos: [{ de: "Araras", para: "Campinas", km: 90 }],
      precoLitro: 6.2,
    })!;
    expect(p.kmTotal).toBe(90);
    expect(p.litros).toBeCloseTo(2.6, 1);
    expect(p.tanques).toBe(0.2);
    expect(p.custo).toBeCloseTo(15.94, 2);
    expect(p.abastecer).toEqual([]);
    expect(p.kmPorTanque).toBe(386);
  });

  it("abastece na parada quando não chega ao próximo destino com reserva", () => {
    const p = planejarViagem({
      ...moto,
      trechos: [
        { de: "Araras", para: "Ribeirão Preto", km: 200 },
        { de: "Ribeirão Preto", para: "Uberaba", km: 250 },
      ],
    })!;
    expect(p.abastecer).toHaveLength(1);
    expect(p.abastecer[0].onde).toBe("Em Ribeirão Preto");
    expect(p.abastecer[0].km).toBe(200);
    expect(p.abastecer[0].kmNoTrecho).toBeNull();
  });

  it("trecho maior que um tanque: abastece no meio do caminho", () => {
    const p = planejarViagem({
      ...moto,
      trechos: [{ de: "São Paulo", para: "Curitiba", km: 900 }],
    })!;
    expect(p.abastecer.length).toBe(2);
    expect(p.abastecer[0].onde).toBe("Entre São Paulo e Curitiba");
    expect(p.abastecer[0].kmNoTrecho).toBe(386);
    expect(p.abastecer[1].kmNoTrecho).toBe(773);
    expect(p.litrosChegada).toBeGreaterThanOrEqual(13 * 0.15 - 0.01);
  });

  it("sair com pouco combustível: abastece antes de sair", () => {
    const p = planejarViagem({
      ...moto,
      litrosSaida: 2,
      trechos: [{ de: "Araras", para: "Limeira", km: 80 }],
    })!;
    expect(p.abastecer[0].onde).toBe("Antes de sair de Araras");
    expect(p.abastecer[0].litros).toBe(11);
  });

  it("dados inválidos → null", () => {
    expect(
      planejarViagem({ ...moto, consumoKml: 0, trechos: [{ de: "a", para: "b", km: 1 }] }),
    ).toBeNull();
    expect(planejarViagem({ ...moto, trechos: [] })).toBeNull();
    expect(
      planejarViagem({ ...moto, trechos: [{ de: "a", para: "b", km: Number.NaN }] }),
    ).toBeNull();
  });
});

describe("montarTrechos", () => {
  it("ida com paradas e ida e volta", () => {
    const locais = ["A", "B", "C"];
    expect(montarTrechos(locais, [10, 20], false)).toEqual([
      { de: "A", para: "B", km: 10 },
      { de: "B", para: "C", km: 20 },
    ]);
    expect(montarTrechos(locais, [10, 20], true).map((t) => `${t.de}-${t.para}`)).toEqual([
      "A-B",
      "B-C",
      "C-B",
      "B-A",
    ]);
  });
});
