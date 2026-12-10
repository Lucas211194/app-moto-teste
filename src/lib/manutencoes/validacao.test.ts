import { describe, expect, it } from "vitest";
import { manutencaoSchema } from "./validacao";

const base = {
  id: "7a1c2e64-1f0e-4d6b-9a55-2b1b8f6c0d11",
  veiculoId: "0b6f7d2c-3b1a-4c8e-8f1a-5d9e2c7b4a10",
  data: "2026-12-10",
  km: 12000,
  itens: ["c3d0f5b2-7e4a-4b19-9c2d-1a8e6f3b5d77"],
  descricao: "",
  valor: 350,
  oficina: " Moto Center ",
};

describe("manutencaoSchema", () => {
  it("aceita item do plano e limpa textos", () => {
    const r = manutencaoSchema.parse(base);
    expect(r.descricao).toBeNull();
    expect(r.oficina).toBe("Moto Center");
  });

  it("aceita só descrição, sem itens", () => {
    expect(
      manutencaoSchema.safeParse({ ...base, itens: [], descricao: "Troca do pneu" }).success,
    ).toBe(true);
  });

  it("recusa sem itens e sem descrição", () => {
    const r = manutencaoSchema.safeParse({ ...base, itens: [], descricao: " " });
    expect(r.success).toBe(false);
  });

  it("recusa campo extra (user_id nunca vem do cliente)", () => {
    expect(manutencaoSchema.safeParse({ ...base, user_id: base.id }).success).toBe(false);
  });

  it("recusa item que não é uuid e descrição longa", () => {
    expect(manutencaoSchema.safeParse({ ...base, itens: ["1; drop table"] }).success).toBe(false);
    expect(manutencaoSchema.safeParse({ ...base, descricao: "x".repeat(501) }).success).toBe(false);
  });

  it("km é opcional", () => {
    expect(manutencaoSchema.safeParse({ ...base, km: null }).success).toBe(true);
  });
});
