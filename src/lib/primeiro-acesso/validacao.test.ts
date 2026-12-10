import { describe, expect, it } from "vitest";
import { perfilSchema, veiculoSchema } from "./validacao";

describe("perfilSchema", () => {
  it("aceita nome com cidade e UF", () => {
    const r = perfilSchema.safeParse({
      nome: " Lucas ",
      cidade: "Santa Bárbara d'Oeste",
      uf: "SP",
    });
    expect(r.success && r.data).toEqual({
      nome: "Lucas",
      cidade: "Santa Bárbara d'Oeste",
      uf: "SP",
    });
  });

  it("aceita sem cidade (pular) e grava nulo", () => {
    const r = perfilSchema.safeParse({ nome: "Lucas", cidade: "", uf: "" });
    expect(r.success && r.data).toEqual({ nome: "Lucas", cidade: null, uf: null });
  });

  it("exige cidade e UF juntas", () => {
    expect(perfilSchema.safeParse({ nome: "L", cidade: "Araras", uf: "" }).success).toBe(false);
    expect(perfilSchema.safeParse({ nome: "L", cidade: "", uf: "SP" }).success).toBe(false);
  });

  it("recusa UF inexistente, cidade estranha e campos extras", () => {
    expect(perfilSchema.safeParse({ nome: "L", cidade: "Araras", uf: "XX" }).success).toBe(false);
    expect(perfilSchema.safeParse({ nome: "L", cidade: "<script>", uf: "SP" }).success).toBe(false);
    expect(
      perfilSchema.safeParse({ nome: "L", cidade: "Araras", uf: "SP", lat: "-22.3" }).success,
    ).toBe(false);
  });
});

describe("veiculoSchema", () => {
  const base = { tipo: "carro", nome: "Onix prata", placa: "abc-1d23", km: "12.345" };

  it("normaliza placa e km", () => {
    const r = veiculoSchema.safeParse(base);
    expect(r.success && r.data).toEqual({
      tipo: "carro",
      nome: "Onix prata",
      placa: "ABC1D23",
      km: 12345,
      capacidadeTanque: null,
    });
  });

  it("capacidade do tanque aceita vírgula e recusa absurdos", () => {
    const ok = veiculoSchema.safeParse({ ...base, capacidadeTanque: "13,5" });
    expect(ok.success && ok.data.capacidadeTanque).toBe(13.5);
    expect(veiculoSchema.safeParse({ ...base, capacidadeTanque: "0" }).success).toBe(false);
    expect(veiculoSchema.safeParse({ ...base, capacidadeTanque: "900" }).success).toBe(false);
    expect(veiculoSchema.safeParse({ ...base, capacidadeTanque: "abc" }).success).toBe(false);
  });

  it("placa é opcional", () => {
    const r = veiculoSchema.safeParse({ ...base, placa: "" });
    expect(r.success && r.data.placa).toBeNull();
  });

  it("recusa placa, km e tipo inválidos", () => {
    expect(veiculoSchema.safeParse({ ...base, placa: "1234ABC" }).success).toBe(false);
    expect(veiculoSchema.safeParse({ ...base, km: "-5" }).success).toBe(false);
    expect(veiculoSchema.safeParse({ ...base, km: "9999999" }).success).toBe(false);
    expect(veiculoSchema.safeParse({ ...base, tipo: "aviao" }).success).toBe(false);
    expect(veiculoSchema.safeParse({ ...base, user_id: "x" }).success).toBe(false);
  });
});
