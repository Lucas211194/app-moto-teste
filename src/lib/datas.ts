import type { DataISO } from "@/types/dominio";

/** Converte "AAAA-MM-DD" para Date no fuso local (meia-noite). */
export function deISO(data: DataISO): Date {
  const [a, m, d] = data.split("-").map(Number);
  return new Date(a, m - 1, d);
}

/** Converte Date para "AAAA-MM-DD" usando a data local (nunca toISOString, que usa UTC). */
export function paraISO(data: Date): DataISO {
  const m = String(data.getMonth() + 1).padStart(2, "0");
  const d = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${m}-${d}`;
}

export function hojeISO(agora: Date = new Date()): DataISO {
  return paraISO(agora);
}

/** Soma meses sem "estourar" o mês: 31/01 + 1 mês = 28/02 (ou 29 em ano bissexto). */
export function somarMeses(data: DataISO, meses: number): DataISO {
  const d = deISO(data);
  const alvo = new Date(d.getFullYear(), d.getMonth() + meses, 1);
  const ultimoDia = new Date(alvo.getFullYear(), alvo.getMonth() + 1, 0).getDate();
  alvo.setDate(Math.min(d.getDate(), ultimoDia));
  return paraISO(alvo);
}

export function somarDias(data: DataISO, dias: number): DataISO {
  const d = deISO(data);
  d.setDate(d.getDate() + dias);
  return paraISO(d);
}

/** Dias inteiros de `de` até `ate` (negativo se `ate` for antes). */
export function diasEntre(de: DataISO, ate: DataISO): number {
  return Math.round((deISO(ate).getTime() - deISO(de).getTime()) / 86_400_000);
}

/** Data de hoje no fuso de Brasília (o servidor roda em UTC). */
export function hojeNoBrasil(agora: Date = new Date()): DataISO {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);
}
