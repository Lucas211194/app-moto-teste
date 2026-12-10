import type { LeituraHodometro } from "@/types/dominio";
import type { Periodo } from "./periodo";

/** Maior km registrado (o banco mantém o mesmo valor em veiculos.km_atual). */
export function kmAtual(leituras: LeituraHodometro[]): number | null {
  return leituras.length ? Math.max(...leituras.map((l) => l.km)) : null;
}

/**
 * Km rodados no período: maior leitura até o fim do período menos a última
 * leitura antes do início. Sem leitura anterior, usa a primeira do período
 * e avisa (parcial = true).
 */
export function kmRodados(
  leituras: LeituraHodometro[],
  periodo: Periodo,
): { km: number; parcial: boolean } | null {
  const antes = leituras.filter((l) => l.data < periodo.inicio);
  const dentro = leituras.filter((l) => l.data >= periodo.inicio && l.data <= periodo.fim);
  if (dentro.length === 0) return null;

  const fim = Math.max(...dentro.map((l) => l.km));
  if (antes.length > 0) {
    const inicio = Math.max(...antes.map((l) => l.km));
    return { km: Math.max(0, fim - inicio), parcial: false };
  }
  return { km: Math.max(0, fim - Math.min(...dentro.map((l) => l.km))), parcial: true };
}

export type ValidacaoKm =
  | { ok: true }
  | { ok: false; motivo: "negativo" }
  | { ok: false; motivo: "menor-que-atual"; atual: number }
  | { ok: false; motivo: "salto-grande"; diferenca: number };

/** Salto acima disso pede confirmação (provável erro de digitação). */
export const SALTO_SUSPEITO_KM = 5000;

/**
 * Valida um novo km. "menor-que-atual" e "salto-grande" não bloqueiam:
 * a interface pede confirmação (pode ser um registro antigo ou uma viagem).
 */
export function validarKm(novo: number, atual: number | null): ValidacaoKm {
  if (!Number.isFinite(novo) || novo < 0) return { ok: false, motivo: "negativo" };
  if (atual == null) return { ok: true };
  if (novo < atual) return { ok: false, motivo: "menor-que-atual", atual };
  if (novo - atual > SALTO_SUSPEITO_KM)
    return { ok: false, motivo: "salto-grande", diferenca: novo - atual };
  return { ok: true };
}
