import { completarValores } from "@/lib/calculos/consumo";

export type CampoValor = "litros" | "valorTotal" | "precoLitro";
export type Valores = Record<CampoValor, string>;

/** "12,5" ou "12.5" → 12.5; vazio ou inválido → null. Aceita "1.234,56". */
export function lerNumero(texto: string): number | null {
  const t = texto.trim();
  if (t === "") return null;
  const normal = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t;
  if (!/^\d+(\.\d+)?$/.test(normal)) return null;
  const n = Number(normal);
  return Number.isFinite(n) ? n : null;
}

const CASAS: Record<CampoValor, number> = { litros: 2, valorTotal: 2, precoLitro: 3 };

export function escreverNumero(n: number, campo: CampoValor): string {
  return n.toFixed(CASAS[campo]).replace(".", ",");
}

/**
 * Depois que a pessoa edita um campo, recalcula o terceiro a partir dos DOIS
 * editados por último (completarValores). O campo calculado é devolvido em
 * `calculado` para a tela marcar como automático.
 */
export function recalcular(
  valores: Valores,
  ordem: CampoValor[],
): { valores: Valores; calculado: CampoValor | null } {
  const [a, b] = ordem.slice(-2);
  if (!a || !b || a === b) return { valores, calculado: null };
  const alvo = (["litros", "valorTotal", "precoLitro"] as const).find((c) => c !== a && c !== b)!;

  const entrada = { litros: null, valorTotal: null, precoLitro: null } as Record<
    CampoValor,
    number | null
  >;
  entrada[a] = lerNumero(valores[a]);
  entrada[b] = lerNumero(valores[b]);
  if (!entrada[a] || !entrada[b]) return { valores: { ...valores, [alvo]: "" }, calculado: null };

  const r = completarValores(entrada);
  const v = r[alvo];
  if (v == null || !Number.isFinite(v) || v <= 0) return { valores, calculado: null };
  return { valores: { ...valores, [alvo]: escreverNumero(v, alvo) }, calculado: alvo };
}

/** Registra que `campo` foi editado agora (sem repetir, os mais recentes no fim). */
export function marcarEdicao(ordem: CampoValor[], campo: CampoValor): CampoValor[] {
  return [...ordem.filter((c) => c !== campo), campo];
}
