import type { Abastecimento } from "@/types/dominio";
import { noPeriodo, type Periodo } from "./periodo";

export interface ResultadoConsumo {
  /** km/l de cada abastecimento de tanque cheio que fecha um trecho medido. */
  porAbastecimento: Map<string, number>;
  /** Média geral de todos os trechos medidos, em km/l. */
  media: number | null;
  kmMedidos: number;
  litrosMedidos: number;
}

function ordenarPorKm(lista: Abastecimento[]): Abastecimento[] {
  return [...lista].sort((a, b) => a.km - b.km || a.data.localeCompare(b.data));
}

/**
 * Consumo pelo método "tanque cheio a tanque cheio".
 *
 * Entre dois abastecimentos com tanque cheio, o consumo é:
 *   (km do segundo − km do primeiro) ÷ (litros de todos os abastecimentos
 *   depois do primeiro, até o segundo inclusive).
 * Abastecimentos parciais entram na soma de litros do trecho em que caem.
 * Antes do primeiro tanque cheio não há como medir, então são ignorados.
 */
export function calcularConsumo(abastecimentos: Abastecimento[]): ResultadoConsumo {
  const porAbastecimento = new Map<string, number>();
  let ultimoCheio: Abastecimento | null = null;
  let litrosTrecho = 0;
  let kmMedidos = 0;
  let litrosMedidos = 0;

  for (const a of ordenarPorKm(abastecimentos)) {
    if (ultimoCheio) litrosTrecho += a.litros;
    if (!a.tanqueCheio) continue;

    if (ultimoCheio && litrosTrecho > 0 && a.km > ultimoCheio.km) {
      const km = a.km - ultimoCheio.km;
      porAbastecimento.set(a.id, km / litrosTrecho);
      kmMedidos += km;
      litrosMedidos += litrosTrecho;
    }
    ultimoCheio = a;
    litrosTrecho = 0;
  }

  return {
    porAbastecimento,
    media: litrosMedidos > 0 ? kmMedidos / litrosMedidos : null,
    kmMedidos,
    litrosMedidos,
  };
}

export interface ResumoPeriodo {
  quantidade: number;
  totalPago: number;
  litros: number;
  /** Preço médio ponderado pelos litros (só abastecimentos com valor). */
  precoMedio: number | null;
  /** Média km/l dos trechos que terminam dentro do período. */
  media: number | null;
  /** Custo de combustível por km rodado. */
  custoPorKm: number | null;
}

/**
 * Resumo de um período. O consumo usa o histórico completo (um trecho pode
 * começar antes do período), mas só conta os trechos que terminam nele.
 */
export function resumirPeriodo(todos: Abastecimento[], periodo: Periodo): ResumoPeriodo {
  const doPeriodo = todos.filter((a) => noPeriodo(a.data, periodo));
  const comValor = doPeriodo.filter((a) => a.valorTotal != null);

  const totalPago = comValor.reduce((s, a) => s + (a.valorTotal ?? 0), 0);
  const litrosComValor = comValor.reduce((s, a) => s + a.litros, 0);
  const litros = doPeriodo.reduce((s, a) => s + a.litros, 0);
  const precoMedio = litrosComValor > 0 ? totalPago / litrosComValor : null;

  const consumo = calcularConsumo(todos);
  let km = 0;
  let l = 0;
  const ordenados = ordenarPorKm(todos);
  for (const a of doPeriodo) {
    const kml = consumo.porAbastecimento.get(a.id);
    if (kml == null) continue;
    const anterior = ordenados
      .slice(0, ordenados.indexOf(a))
      .reverse()
      .find((x) => x.tanqueCheio);
    if (!anterior) continue;
    const kmTrecho = a.km - anterior.km;
    km += kmTrecho;
    l += kmTrecho / kml;
  }
  const media = l > 0 ? km / l : null;

  return {
    quantidade: doPeriodo.length,
    totalPago,
    litros,
    precoMedio,
    media,
    custoPorKm: precoMedio != null && media ? precoMedio / media : null,
  };
}

/** Calculadora simples: km rodados ÷ litros. */
export function mediaSimples(km: number, litros: number): number | null {
  return km > 0 && litros > 0 ? km / litros : null;
}

/**
 * Preenche o terceiro valor entre litros, valor total e preço por litro
 * quando dois deles são conhecidos.
 */
export function completarValores(v: {
  litros?: number | null;
  valorTotal?: number | null;
  precoLitro?: number | null;
}): { litros: number | null; valorTotal: number | null; precoLitro: number | null } {
  const litros = v.litros ?? null;
  const valorTotal = v.valorTotal ?? null;
  const precoLitro = v.precoLitro ?? null;
  if (litros && valorTotal != null && precoLitro == null)
    return { litros, valorTotal, precoLitro: round(valorTotal / litros, 3) };
  if (litros && precoLitro && valorTotal == null)
    return { litros, valorTotal: round(litros * precoLitro, 2), precoLitro };
  if (!litros && valorTotal && precoLitro)
    return { litros: round(valorTotal / precoLitro, 2), valorTotal, precoLitro };
  return { litros, valorTotal, precoLitro };
}

function round(n: number, casas: number): number {
  const f = 10 ** casas;
  return Math.round(n * f) / f;
}
