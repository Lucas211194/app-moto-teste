import { describe, expect, it } from "vitest";
import { destinoSeguro, rotaPublica, rotaSoParaVisitantes } from "./rotas";

describe("destinoSeguro", () => {
  it("aceita caminhos internos", () => {
    expect(destinoSeguro("/abastecimentos")).toBe("/abastecimentos");
    expect(destinoSeguro("/historico?periodo=3m")).toBe("/historico?periodo=3m");
  });

  it("bloqueia redirecionamento para outros sites", () => {
    for (const ruim of [
      "//evil.com",
      "/\\evil.com",
      "https://evil.com",
      "evil.com",
      "/a\\b",
      "/a\nb",
    ]) {
      expect(destinoSeguro(ruim)).toBe("/");
    }
  });

  it("usa o padrão para valores vazios ou estranhos", () => {
    expect(destinoSeguro(undefined)).toBe("/");
    expect(destinoSeguro("")).toBe("/");
    expect(destinoSeguro(42)).toBe("/");
    expect(destinoSeguro("/" + "a".repeat(300))).toBe("/");
    expect(destinoSeguro(null, "/nova-senha")).toBe("/nova-senha");
  });

  it("não volta para telas de visitante depois do login", () => {
    expect(destinoSeguro("/login")).toBe("/");
    expect(destinoSeguro("/cadastro?x=1")).toBe("/");
  });
});

describe("rotas", () => {
  it("separa telas de visitante e públicas", () => {
    expect(rotaSoParaVisitantes("/login")).toBe(true);
    expect(rotaSoParaVisitantes("/loginx")).toBe(false);
    expect(rotaPublica("/auth/callback")).toBe(true);
    expect(rotaPublica("/termos")).toBe(true);
    expect(rotaPublica("/")).toBe(false);
    expect(rotaPublica("/aceitar-termos")).toBe(false);
  });
});
