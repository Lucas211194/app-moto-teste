import { describe, expect, it } from "vitest";
import { cadastroSchema, dadosDoForm, errosPorCampo, loginSchema, senhaNova } from "./validacao";

describe("senhaNova", () => {
  it("exige 8 caracteres, letra e número", () => {
    expect(senhaNova.safeParse("abc12345").success).toBe(true);
    expect(senhaNova.safeParse("ção12345").success).toBe(true);
    expect(senhaNova.safeParse("abc1234").success).toBe(false);
    expect(senhaNova.safeParse("abcdefgh").success).toBe(false);
    expect(senhaNova.safeParse("12345678").success).toBe(false);
    expect(senhaNova.safeParse("a1".repeat(37)).success).toBe(false);
  });
});

describe("cadastroSchema", () => {
  const base = {
    email: " Lucas@Exemplo.com ",
    senha: "moto2026",
    confirmacao: "moto2026",
    termos: "on",
  };

  it("normaliza o e-mail", () => {
    const r = cadastroSchema.safeParse(base);
    expect(r.success && r.data.email).toBe("lucas@exemplo.com");
  });

  it("exige o aceite dos termos", () => {
    const r = cadastroSchema.safeParse({ ...base, termos: undefined });
    expect(r.success).toBe(false);
    if (!r.success) expect(errosPorCampo(r.error).termos).toMatch(/aceite/);
  });

  it("confere a confirmação da senha", () => {
    const r = cadastroSchema.safeParse({ ...base, confirmacao: "outra123" });
    expect(r.success).toBe(false);
    if (!r.success) expect(errosPorCampo(r.error).confirmacao).toBe("As senhas não são iguais.");
  });
});

describe("campos extras", () => {
  it("o schema estrito recusa campos que não pertencem ao formulário", () => {
    const r = loginSchema.safeParse({ email: "a@b.com", senha: "x", user_id: "outro-usuario" });
    expect(r.success).toBe(false);
  });

  it("dadosDoForm lê só a lista branca", () => {
    const fd = new FormData();
    fd.set("email", "a@b.com");
    fd.set("senha", "x");
    fd.set("$ACTION_ID_abc", "");
    fd.set("user_id", "outro-usuario");
    expect(dadosDoForm(fd, ["email", "senha"])).toEqual({ email: "a@b.com", senha: "x" });
  });
});

describe("loginSchema", () => {
  it("recusa e-mail inválido", () => {
    const r = loginSchema.safeParse({ email: "nao-e-email", senha: "x" });
    expect(r.success).toBe(false);
    if (!r.success) expect(errosPorCampo(r.error).email).toBe("E-mail inválido.");
  });
});
