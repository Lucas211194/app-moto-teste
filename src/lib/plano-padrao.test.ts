import { describe, expect, it } from "vitest";
import {
  PLANO_CARRO,
  PLANO_CLASSIC_350,
  PLANO_MOTO,
  PLANO_OUTRO,
  planoPadrao,
} from "./plano-padrao";

describe("planos padrão", () => {
  it("escolhe o plano pelo tipo", () => {
    expect(planoPadrao("moto")).toBe(PLANO_MOTO);
    expect(planoPadrao("carro")).toBe(PLANO_CARRO);
    expect(planoPadrao("outro")).toBe(PLANO_OUTRO);
  });

  it("todo item respeita as regras do banco", () => {
    for (const plano of [PLANO_MOTO, PLANO_CARRO, PLANO_OUTRO, PLANO_CLASSIC_350]) {
      const nomes = new Set<string>();
      for (const item of plano) {
        expect(item.nome.length).toBeGreaterThan(0);
        expect(item.nome.length).toBeLessThanOrEqual(80);
        expect(item.intervaloKm !== null || item.intervaloMeses !== null).toBe(true);
        if (item.intervaloKm !== null) expect(item.intervaloKm).toBeGreaterThan(0);
        if (item.intervaloMeses !== null) expect(item.intervaloMeses).toBeGreaterThan(0);
        expect(nomes.has(item.nome)).toBe(false);
        nomes.add(item.nome);
      }
    }
  });
});
