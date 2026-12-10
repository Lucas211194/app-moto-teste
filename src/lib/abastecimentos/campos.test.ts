import { describe, expect, it } from "vitest";
import { lerNumero, marcarEdicao, recalcular, type Valores } from "./campos";

const vazio: Valores = { litros: "", valorTotal: "", precoLitro: "" };

describe("lerNumero", () => {
  it("entende vírgula, ponto e milhar", () => {
    expect(lerNumero("12,5")).toBe(12.5);
    expect(lerNumero("12.5")).toBe(12.5);
    expect(lerNumero("1.234,56")).toBe(1234.56);
    expect(lerNumero(" 6 ")).toBe(6);
  });
  it("vazio ou lixo → null", () => {
    expect(lerNumero("")).toBeNull();
    expect(lerNumero("abc")).toBeNull();
    expect(lerNumero("-3")).toBeNull();
  });
});

describe("recalcular", () => {
  it("litros + total → preço por litro", () => {
    const r = recalcular({ ...vazio, litros: "10", valorTotal: "62,90" }, ["litros", "valorTotal"]);
    expect(r).toEqual({
      valores: { litros: "10", valorTotal: "62,90", precoLitro: "6,290" },
      calculado: "precoLitro",
    });
  });

  it("litros + preço → total", () => {
    const r = recalcular({ ...vazio, litros: "12,5", precoLitro: "6,19" }, [
      "precoLitro",
      "litros",
    ]);
    expect(r.valores.valorTotal).toBe("77,38");
    expect(r.calculado).toBe("valorTotal");
  });

  it("total + preço → litros", () => {
    const r = recalcular({ ...vazio, valorTotal: "50", precoLitro: "6,25" }, [
      "valorTotal",
      "precoLitro",
    ]);
    expect(r.valores.litros).toBe("8,00");
  });

  it("usa os dois editados por último e sobrescreve o terceiro", () => {
    const v = { litros: "10", valorTotal: "60,00", precoLitro: "6,000" };
    let ordem = marcarEdicao(["litros", "valorTotal"], "precoLitro"); // agora: total + preço
    const r = recalcular({ ...v, precoLitro: "5" }, ordem);
    expect(r.valores.litros).toBe("12,00");
    ordem = marcarEdicao(ordem, "litros");
    expect(ordem).toEqual(["valorTotal", "precoLitro", "litros"]);
  });

  it("com só um campo ou valor inválido não calcula", () => {
    expect(recalcular({ ...vazio, litros: "10" }, ["litros"]).calculado).toBeNull();
    const r = recalcular({ litros: "10", valorTotal: "abc", precoLitro: "6,000" }, [
      "litros",
      "valorTotal",
    ]);
    expect(r.calculado).toBeNull();
    expect(r.valores.precoLitro).toBe("");
  });
});
