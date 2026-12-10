import type { Abastecimento } from "@/types/dominio";
import { calcularConsumo } from "./consumo";

export interface Autonomia {
  /** Km que ainda dá para rodar, aproximado (arredondado para baixo). */
  km: number;
  /** Litros estimados no tanque. */
  litros: number;
  /** Fração do tanque, de 0 a 1 (para a barrinha). */
  fracao: number;
}

/**
 * Autonomia a partir do último tanque cheio:
 *   litros no tanque = capacidade + litros de parciais depois dele − km rodados ÷ média
 *   km restantes     = litros no tanque × média
 * O tanque nunca passa da capacidade nem fica negativo. É uma estimativa:
 * a média real muda com estrada, cidade e carga.
 */
export function autonomiaRestante(p: {
  capacidade: number;
  kmDesdeCheio: number;
  mediaKml: number;
  litrosParciais?: number;
}): Autonomia | null {
  const { capacidade, kmDesdeCheio, mediaKml, litrosParciais = 0 } = p;
  if (!(capacidade > 0) || !(mediaKml > 0) || !(kmDesdeCheio >= 0) || !(litrosParciais >= 0))
    return null;

  const consumidos = kmDesdeCheio / mediaKml;
  const litros = Math.min(capacidade, Math.max(0, capacidade + litrosParciais - consumidos));
  return {
    km: Math.floor(litros * mediaKml),
    litros: Math.round(litros * 10) / 10,
    fracao: litros / capacidade,
  };
}

/**
 * Autonomia do veículo com o histórico de abastecimentos.
 * Precisa de capacidade do tanque, de um tanque cheio registrado e de média
 * medida (pelo menos dois tanques cheios). Sem isso, null.
 */
export function estimarAutonomia(
  abastecimentos: Abastecimento[],
  kmAtual: number | null,
  capacidade: number | null,
): Autonomia | null {
  if (!capacidade) return null;
  const media = calcularConsumo(abastecimentos).media;
  if (!media) return null;

  const ordenados = [...abastecimentos].sort((a, b) => a.km - b.km || a.data.localeCompare(b.data));
  const indiceCheio = ordenados.findLastIndex((a) => a.tanqueCheio);
  if (indiceCheio < 0) return null;

  const ultimoCheio = ordenados[indiceCheio];
  const litrosParciais = ordenados.slice(indiceCheio + 1).reduce((s, a) => s + a.litros, 0);
  const km = Math.max(kmAtual ?? 0, ordenados.at(-1)?.km ?? 0);

  return autonomiaRestante({
    capacidade,
    kmDesdeCheio: km - ultimoCheio.km,
    mediaKml: media,
    litrosParciais,
  });
}
