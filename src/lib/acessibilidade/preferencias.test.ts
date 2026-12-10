import { describe, expect, it } from "vitest";
import { PADRAO, SCRIPT_INICIAL, atributos, normalizar } from "./preferencias";

describe("preferências de acessibilidade", () => {
  it("vazio ou lixo → padrão", () => {
    expect(normalizar(null)).toEqual(PADRAO);
    expect(normalizar("x")).toEqual(PADRAO);
    expect(normalizar({ texto: "gigante", cores: 3 })).toEqual(PADRAO);
  });

  it("mantém valores válidos e descarta o resto", () => {
    const p = normalizar({ texto: "muito-grande", mao: "esquerda", extra: "x" });
    expect(p.texto).toBe("muito-grande");
    expect(p.mao).toBe("esquerda");
    expect(p).not.toHaveProperty("extra");
  });

  it("vira atributos data-*", () => {
    expect(atributos({ ...PADRAO, contraste: "alto" })["data-contraste"]).toBe("alto");
    expect(Object.keys(atributos(PADRAO))).toHaveLength(6);
  });

  it("o script inicial aplica as mesmas regras", () => {
    const attrs: Record<string, string> = {};
    const doc = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
    const armazenamento = { getItem: () => JSON.stringify({ texto: "grande", cores: "invalido" }) };
    new Function("document", "localStorage", SCRIPT_INICIAL)(doc, armazenamento);
    expect(attrs["data-texto"]).toBe("grande");
    expect(attrs["data-cores"]).toBe("padrao");
    expect(attrs["data-mao"]).toBe("direita");
  });
});
