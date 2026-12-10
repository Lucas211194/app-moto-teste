import { describe, expect, it } from "vitest";
import { extrairLugar, extrairTrechos } from "./extrair";

describe("extrairLugar", () => {
  it("cidade do Brasil", () => {
    const json = [
      {
        lat: "-22.357",
        lon: "-47.384",
        name: "Araras",
        display_name: "Araras, Região Imediata de Araras, São Paulo, Brasil",
        address: { city: "Araras", country_code: "br", "ISO3166-2-lvl4": "BR-SP" },
      },
    ];
    expect(extrairLugar(json)).toEqual({ lat: -22.357, lon: -47.384, rotulo: "Araras - SP" });
  });

  it("ponto dentro de uma cidade", () => {
    const json = [
      {
        lat: "-23.56",
        lon: "-46.65",
        name: "Avenida Paulista",
        address: { city: "São Paulo", country_code: "br", "ISO3166-2-lvl4": "BR-SP" },
      },
    ];
    expect(extrairLugar(json)?.rotulo).toBe("Avenida Paulista, São Paulo - SP");
  });

  it("vazio ou inválido → null", () => {
    expect(extrairLugar([])).toBeNull();
    expect(extrairLugar({ erro: 1 })).toBeNull();
    expect(extrairLugar([{ lat: "abc", lon: "1" }])).toBeNull();
  });
});

describe("extrairTrechos", () => {
  const ok = {
    code: "Ok",
    routes: [
      {
        legs: [
          { distance: 88_412, duration: 4_020 },
          { distance: 152_049.6, duration: 6_300 },
        ],
      },
    ],
  };
  it("metros e segundos → km e minutos", () => {
    expect(extrairTrechos(ok, 2)).toEqual([
      { km: 88.4, minutos: 67 },
      { km: 152, minutos: 105 },
    ]);
  });
  it("quantidade de trechos errada ou erro → null", () => {
    expect(extrairTrechos(ok, 3)).toBeNull();
    expect(extrairTrechos({ code: "NoRoute", routes: [] }, 1)).toBeNull();
  });
});
