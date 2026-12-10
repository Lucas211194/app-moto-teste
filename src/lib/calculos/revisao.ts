import { diasEntre, somarMeses } from "@/lib/datas";
import type { DataISO, ItemPlano, Manutencao } from "@/types/dominio";

export type StatusItem = "vencido" | "em-breve" | "em-dia" | "sem-registro";

export interface SituacaoItem {
  status: StatusItem;
  /** Quanto do intervalo já foi usado (0 a 1+), pelo critério mais adiantado. */
  progresso: number;
  /** Km em que vence (se o item tiver intervalo de km). */
  proximoKm: number | null;
  /** Data em que vence (se o item tiver intervalo de meses). */
  proximaData: DataISO | null;
  kmRestantes: number | null;
  diasRestantes: number | null;
  ultima: { data: DataISO | null; km: number | null } | null;
}

/** Limites do aviso "em breve". */
export const AVISO = { fracaoIntervalo: 0.1, kmMinimo: 300, dias: 30 } as const;

/** Última execução do item: a mais recente entre o histórico e o "antes do app". */
export function ultimaExecucao(
  item: ItemPlano,
  manutencoes: Manutencao[],
): { data: DataISO | null; km: number | null } | null {
  const candidatos: { data: DataISO | null; km: number | null }[] = [];
  if (item.ultimaData || item.ultimoKm != null)
    candidatos.push({ data: item.ultimaData, km: item.ultimoKm });
  for (const m of manutencoes) if (m.itens.includes(item.id)) candidatos.push(m);
  if (candidatos.length === 0) return null;
  return candidatos.sort(
    (a, b) => (b.data ?? "").localeCompare(a.data ?? "") || (b.km ?? -1) - (a.km ?? -1),
  )[0];
}

function emBreveKm(restante: number, intervalo: number): boolean {
  return restante <= Math.max(AVISO.kmMinimo, intervalo * AVISO.fracaoIntervalo);
}

/**
 * Situação de um item do plano. Vence no que acontecer primeiro: km ou tempo.
 * Itens de "marco fixo" sem registro vencem no próximo múltiplo do intervalo
 * (ex.: com 22.000 km e revisão a cada 5.000, a próxima é com 25.000).
 */
export function situacaoItem(
  item: ItemPlano,
  manutencoes: Manutencao[],
  kmAtual: number | null,
  hoje: DataISO,
): SituacaoItem {
  const ultima = ultimaExecucao(item, manutencoes);
  const base: SituacaoItem = {
    status: "sem-registro",
    progresso: 0,
    proximoKm: null,
    proximaData: null,
    kmRestantes: null,
    diasRestantes: null,
    ultima,
  };

  if (!ultima) {
    if (item.marcoFixo && item.intervaloKm && kmAtual != null) {
      const proximoKm =
        Math.floor(kmAtual / item.intervaloKm) * item.intervaloKm + item.intervaloKm;
      const kmRestantes = proximoKm - kmAtual;
      return {
        ...base,
        status: emBreveKm(kmRestantes, item.intervaloKm) ? "em-breve" : "em-dia",
        progresso: 1 - kmRestantes / item.intervaloKm,
        proximoKm,
        kmRestantes,
      };
    }
    return base;
  }

  let progresso = 0;
  let vencido = false;
  let emBreve = false;
  let proximoKm: number | null = null;
  let kmRestantes: number | null = null;
  let proximaData: DataISO | null = null;
  let diasRestantes: number | null = null;

  if (item.intervaloKm && ultima.km != null && kmAtual != null) {
    proximoKm = ultima.km + item.intervaloKm;
    kmRestantes = proximoKm - kmAtual;
    progresso = Math.max(progresso, (kmAtual - ultima.km) / item.intervaloKm);
    if (kmRestantes <= 0) vencido = true;
    else if (emBreveKm(kmRestantes, item.intervaloKm)) emBreve = true;
  }

  if (item.intervaloMeses && ultima.data) {
    proximaData = somarMeses(ultima.data, item.intervaloMeses);
    diasRestantes = diasEntre(hoje, proximaData);
    const total = diasEntre(ultima.data, proximaData);
    progresso = Math.max(progresso, total > 0 ? 1 - diasRestantes / total : 1);
    if (diasRestantes <= 0) vencido = true;
    else if (diasRestantes <= AVISO.dias) emBreve = true;
  }

  const temCriterio = proximoKm != null || proximaData != null;
  return {
    ...base,
    status: vencido ? "vencido" : emBreve ? "em-breve" : temCriterio ? "em-dia" : "sem-registro",
    progresso: vencido ? Math.max(progresso, 1) : progresso,
    proximoKm,
    proximaData,
    kmRestantes,
    diasRestantes,
  };
}

const PESO: Record<StatusItem, number> = {
  vencido: 0,
  "em-breve": 1,
  "em-dia": 2,
  "sem-registro": 3,
};

/** Ordena do mais urgente para o menos urgente. */
export function porUrgencia(a: SituacaoItem, b: SituacaoItem): number {
  return PESO[a.status] - PESO[b.status] || b.progresso - a.progresso;
}
