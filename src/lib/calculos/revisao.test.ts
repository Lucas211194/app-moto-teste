import { describe, expect, it } from "vitest";
import type { ItemPlano, Manutencao } from "@/types/dominio";
import { porUrgencia, situacaoItem } from "./revisao";

function item(p: Partial<ItemPlano>): ItemPlano {
  return {
    id: "i1",
    veiculoId: "v1",
    nome: "Item",
    intervaloKm: null,
    intervaloMeses: null,
    marcoFixo: false,
    ultimaData: null,
    ultimoKm: null,
    ordem: 0,
    ...p,
  };
}

const manut = (p: Partial<Manutencao>): Manutencao => ({
  id: "m1",
  veiculoId: "v1",
  data: "2026-06-01",
  km: null,
  descricao: null,
  valor: null,
  oficina: null,
  itens: ["i1"],
  ...p,
});

const HOJE = "2026-12-10";

describe("situacaoItem", () => {
  it("revisão de marco fixo sem registro vence no próximo múltiplo", () => {
    const s = situacaoItem(
      item({ intervaloKm: 5000, intervaloMeses: 6, marcoFixo: true }),
      [],
      22000,
      HOJE,
    );
    expect(s).toMatchObject({ status: "em-dia", proximoKm: 25000, kmRestantes: 3000 });
  });

  it("marco fixo exatamente no múltiplo aponta para o seguinte", () => {
    const s = situacaoItem(item({ intervaloKm: 5000, marcoFixo: true }), [], 25000, HOJE);
    expect(s.proximoKm).toBe(30000);
  });

  it("sem registro e sem marco fixo", () => {
    expect(situacaoItem(item({ intervaloKm: 10000 }), [], 22000, HOJE).status).toBe("sem-registro");
  });

  it("vence pelo km", () => {
    const s = situacaoItem(
      item({ intervaloKm: 5000 }),
      [manut({ km: 17000, data: "2026-11-01" })],
      22100,
      HOJE,
    );
    expect(s.status).toBe("vencido");
    expect(s.kmRestantes).toBe(-100);
  });

  it("fica em breve perto do km", () => {
    const s = situacaoItem(item({ intervaloKm: 5000 }), [manut({ km: 17500 })], 22300, HOJE);
    expect(s.status).toBe("em-breve");
  });

  it("vence pelo tempo antes do km (o que vier primeiro)", () => {
    const s = situacaoItem(
      item({ intervaloKm: 10000, intervaloMeses: 12 }),
      [manut({ km: 20000, data: "2025-11-01" })],
      21000,
      HOJE,
    );
    expect(s.status).toBe("vencido");
    expect(s.proximaData).toBe("2026-11-01");
  });

  it("usa a execução mais recente entre histórico e 'antes do app'", () => {
    const s = situacaoItem(
      item({ intervaloKm: 5000, ultimaData: "2026-10-01", ultimoKm: 20000 }),
      [manut({ km: 15000, data: "2026-03-01" })],
      22000,
      HOJE,
    );
    expect(s.proximoKm).toBe(25000);
  });

  it("soma meses sem estourar o fim do mês", () => {
    const s = situacaoItem(
      item({ intervaloMeses: 1 }),
      [manut({ data: "2026-01-31" })],
      null,
      "2026-02-10",
    );
    expect(s.proximaData).toBe("2026-02-28");
  });

  it("ordena por urgência", () => {
    const a = situacaoItem(item({ intervaloKm: 5000 }), [manut({ km: 10000 })], 22000, HOJE);
    const b = situacaoItem(item({ intervaloKm: 10000 }), [], 22000, HOJE);
    expect([b, a].sort(porUrgencia)[0]).toBe(a);
  });
});
