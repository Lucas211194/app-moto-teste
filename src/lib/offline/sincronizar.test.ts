import { describe, expect, it } from "vitest";
import type { EntradaAbastecimento } from "@/lib/abastecimentos/validacao";
import { sincronizar, type Fila, type ItemFila } from "./sincronizar";

function memoria(itens: ItemFila[]): Fila & { itens: Map<string, ItemFila> } {
  const mapa = new Map(itens.map((i) => [i.id, i]));
  return {
    itens: mapa,
    listar: async (u) => [...mapa.values()].filter((i) => i.userId === u),
    salvar: async (i) => void mapa.set(i.id, i),
    remover: async (id) => void mapa.delete(id),
  };
}

const entrada = (id: string) => ({ id }) as unknown as EntradaAbastecimento;
const item = (id: string, userId = "eu", criadoEm = 0): ItemFila => ({
  id,
  userId,
  entrada: entrada(id),
  criadoEm,
});

describe("sincronizar", () => {
  it("envia em ordem e esvazia a fila", async () => {
    const fila = memoria([item("b", "eu", 2), item("a", "eu", 1)]);
    const enviados: string[] = [];
    const r = await sincronizar(fila, "eu", async (e) => (enviados.push(e.id), { ok: true }));
    expect(enviados).toEqual(["a", "b"]);
    expect(r).toEqual({ enviados: 2, pendentes: 0, falhas: 0 });
  });

  it("nunca envia a fila de outra conta", async () => {
    const fila = memoria([item("a", "eu"), item("x", "outra")]);
    const enviados: string[] = [];
    await sincronizar(fila, "eu", async (e) => (enviados.push(e.id), { ok: true }));
    expect(enviados).toEqual(["a"]);
    expect(fila.itens.has("x")).toBe(true);
  });

  it("sem rede: para e mantém tudo", async () => {
    const fila = memoria([item("a", "eu", 1), item("b", "eu", 2)]);
    const r = await sincronizar(fila, "eu", async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(r).toEqual({ enviados: 0, pendentes: 2, falhas: 0 });
  });

  it("dado inválido vira falha e o resto segue", async () => {
    const fila = memoria([item("a", "eu", 1), item("b", "eu", 2)]);
    const r = await sincronizar(fila, "eu", async (e) =>
      e.id === "a" ? { ok: false, erros: { km: "x" } } : { ok: true },
    );
    expect(r).toEqual({ enviados: 1, pendentes: 0, falhas: 1 });
    expect(fila.itens.get("a")?.falhou).toBe(true);
  });

  it("sessão expirada: para sem marcar falha", async () => {
    const fila = memoria([item("a")]);
    const r = await sincronizar(fila, "eu", async () => ({
      ok: false,
      sessao: false,
      mensagem: "x",
    }));
    expect(r).toEqual({ enviados: 0, pendentes: 1, falhas: 0 });
  });
});
