import { describe, expect, it } from "vitest";
import { extrairCidadeUf } from "./extrair";
import { Limitador } from "./limitador";

describe("extrairCidadeUf", () => {
  const base = {
    lat: "-22.36",
    lon: "-47.38",
    display_name: "Rua X, 123, Centro, Araras, São Paulo, 13600-000, Brasil",
    address: {
      road: "Rua X",
      suburb: "Centro",
      city: "Araras",
      state: "São Paulo",
      "ISO3166-2-lvl4": "BR-SP",
      postcode: "13600-000",
      country_code: "br",
    },
  };

  it("devolve só cidade e UF", () => {
    expect(extrairCidadeUf(base)).toEqual({ cidade: "Araras", uf: "SP" });
  });

  it("usa town, município ou vila quando não há city", () => {
    const semCity = { ...base.address, city: undefined, town: "Uchoa" };
    expect(extrairCidadeUf({ address: semCity })).toEqual({
      cidade: "Uchoa",
      uf: "SP",
    });
  });

  it("recusa fora do Brasil, sem UF ou resposta estranha", () => {
    expect(extrairCidadeUf({ address: { ...base.address, country_code: "pt" } })).toBeNull();
    expect(
      extrairCidadeUf({ address: { ...base.address, "ISO3166-2-lvl4": undefined } }),
    ).toBeNull();
    expect(extrairCidadeUf({ address: { ...base.address, "ISO3166-2-lvl4": "BR-XX" } })).toBeNull();
    expect(extrairCidadeUf({ error: "Unable to geocode" })).toBeNull();
    expect(extrairCidadeUf("lixo")).toBeNull();
  });
});

describe("Limitador", () => {
  it("bloqueia antes do intervalo e libera depois", () => {
    let agora = 0;
    const l = new Limitador(1000, () => agora);
    expect(l.permitir("u1")).toBe(true);
    expect(l.permitir("u1")).toBe(false);
    expect(l.permitir("u2")).toBe(true);
    agora = 999;
    expect(l.espera("u1")).toBe(1);
    agora = 1000;
    expect(l.permitir("u1")).toBe(true);
  });
});
