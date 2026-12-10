import { describe, expect, it } from "vitest";
import type { SituacaoItem } from "@/lib/calculos";
import { textoSituacao } from "./texto";

const base: SituacaoItem = {
  status: "em-dia",
  progresso: 0.5,
  proximoKm: null,
  proximaData: null,
  kmRestantes: null,
  diasRestantes: null,
  ultima: null,
};

describe("textoSituacao", () => {
  it("km e data", () => {
    const t = textoSituacao({
      ...base,
      proximoKm: 15000,
      kmRestantes: 480,
      proximaData: "2027-06-10",
      diasRestantes: 180,
    });
    expect(t).toBe("Próxima com 15.000 km (faltam 480 km) ou até 10/06/2027");
  });
  it("vencido por km", () => {
    const t = textoSituacao({ ...base, status: "vencido", proximoKm: 10000, kmRestantes: -250 });
    expect(t).toBe("Venceu com 10.000 km (passou 250 km)");
  });
  it("sem registro", () => {
    expect(textoSituacao({ ...base, status: "sem-registro" })).toMatch(/sem registro/i);
  });
});
