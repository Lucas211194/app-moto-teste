import { describe, expect, it } from "vitest";
import { abastecimentoSchema } from "./validacao";

const base = {
  id: "0b7f3c1e-8d5a-4c7e-9f1a-2b3c4d5e6f70",
  veiculoId: "1c8e4d2f-9e6b-4d8f-8a2b-3c4d5e6f7081",
  data: "2026-12-10",
  km: 15230,
  litros: 12.5,
  valorTotal: 77.38,
  tanqueCheio: true,
  posto: "  Posto Avenida ",
};

describe("abastecimentoSchema", () => {
  it("aceita e limpa o posto", () => {
    const r = abastecimentoSchema.safeParse(base);
    expect(r.success && r.data.posto).toBe("Posto Avenida");
  });

  it("valor e posto são opcionais", () => {
    const r = abastecimentoSchema.safeParse({ ...base, valorTotal: null, posto: "" });
    expect(r.success && r.data.posto).toBeNull();
  });

  it("recusa campos extras, ids e números inválidos", () => {
    expect(abastecimentoSchema.safeParse({ ...base, user_id: base.id }).success).toBe(false);
    expect(abastecimentoSchema.safeParse({ ...base, veiculoId: "1; drop table" }).success).toBe(
      false,
    );
    expect(abastecimentoSchema.safeParse({ ...base, litros: 0 }).success).toBe(false);
    expect(abastecimentoSchema.safeParse({ ...base, km: 12.5 }).success).toBe(false);
    expect(abastecimentoSchema.safeParse({ ...base, data: "10/12/2026" }).success).toBe(false);
    expect(abastecimentoSchema.safeParse({ ...base, posto: "x".repeat(81) }).success).toBe(false);
  });
});
