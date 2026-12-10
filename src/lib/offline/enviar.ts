import { registrarAbastecimento, type ResultadoAbastecimento } from "@/lib/abastecimentos/actions";
import type { EntradaAbastecimento } from "@/lib/abastecimentos/validacao";
import { avisarMudancaFila, filaIDB } from "./fila-idb";

/**
 * Envia o abastecimento; sem sinal (ou se a rede cair no meio), guarda na fila
 * do aparelho para mandar depois. Roda só no navegador.
 */
export async function enviarOuGuardar(
  entrada: EntradaAbastecimento,
  userId: string,
): Promise<ResultadoAbastecimento | { ok: true; offline: true }> {
  const guardar = async () => {
    await filaIDB.salvar({ id: entrada.id, userId, entrada, criadoEm: Date.now() });
    avisarMudancaFila();
    return { ok: true as const, offline: true as const };
  };

  if (!navigator.onLine) return guardar();
  try {
    return await registrarAbastecimento(entrada);
  } catch {
    return guardar();
  }
}
