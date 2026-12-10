import { deISO, paraISO, somarDias } from "@/lib/datas";
import type { DataISO } from "@/types/dominio";

export type TipoPeriodo = "semana" | "mes" | "personalizado";

export interface Periodo {
  inicio: DataISO;
  /** Inclusivo. */
  fim: DataISO;
}

/** Semana de segunda a domingo que contém a data. */
export function semanaDe(data: DataISO): Periodo {
  const d = deISO(data);
  const desdeSegunda = (d.getDay() + 6) % 7;
  const inicio = somarDias(data, -desdeSegunda);
  return { inicio, fim: somarDias(inicio, 6) };
}

/** Mês calendário que contém a data. */
export function mesDe(data: DataISO): Periodo {
  const d = deISO(data);
  return {
    inicio: paraISO(new Date(d.getFullYear(), d.getMonth(), 1)),
    fim: paraISO(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
  };
}

export function noPeriodo(data: DataISO, periodo: Periodo): boolean {
  return data >= periodo.inicio && data <= periodo.fim;
}

/** Garante início <= fim (o usuário pode escolher as datas ao contrário). */
export function normalizarPeriodo(a: DataISO, b: DataISO): Periodo {
  return a <= b ? { inicio: a, fim: b } : { inicio: b, fim: a };
}
