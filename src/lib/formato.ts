/** Formatação em pt-BR usada nas telas. */
const n0 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const n1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const fmtKm = (v: number) => `${n0.format(v)} km`;
export const fmtLitros = (v: number) => `${n2.format(v)} L`;
export const fmtKml = (v: number) => `${n1.format(v)} km/l`;
export const fmtReais = (v: number) => brl.format(v);
export const fmtPrecoLitro = (v: number) => `${brl.format(v).replace(/\s/g, " ")}/L`;

/** "2026-12-10" → "10/12/2026" (sem passar por Date, para não errar o fuso). */
export function fmtData(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}
