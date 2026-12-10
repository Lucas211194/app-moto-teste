import type { ResultadoAbastecimento } from "@/lib/abastecimentos/actions";
import type { EntradaAbastecimento } from "@/lib/abastecimentos/validacao";

export interface ItemFila {
  /** Mesmo id do abastecimento: reenviar não duplica no banco. */
  id: string;
  /** Dono do registro. A fila de outra conta no mesmo aparelho nunca é enviada. */
  userId: string;
  entrada: EntradaAbastecimento;
  criadoEm: number;
  /** Recusado pelo servidor por dado inválido (não adianta reenviar). */
  falhou?: boolean;
}

export interface Fila {
  listar(userId: string): Promise<ItemFila[]>;
  salvar(item: ItemFila): Promise<void>;
  remover(id: string): Promise<void>;
}

export interface ResumoSync {
  enviados: number;
  pendentes: number;
  falhas: number;
}

/**
 * Envia os itens pendentes do usuário, um de cada vez, na ordem em que foram
 * feitos. Erro de rede ou sessão expirada: para e tenta depois. Dado
 * recusado pela validação: marca como falha e segue com o próximo.
 */
export async function sincronizar(
  fila: Fila,
  userId: string,
  enviar: (e: EntradaAbastecimento) => Promise<ResultadoAbastecimento>,
): Promise<ResumoSync> {
  const itens = (await fila.listar(userId)).sort((a, b) => a.criadoEm - b.criadoEm);
  let enviados = 0;

  for (const item of itens) {
    if (item.falhou) continue;
    let r: ResultadoAbastecimento;
    try {
      r = await enviar(item.entrada);
    } catch {
      break; // sem rede de novo
    }
    if (r.ok) {
      await fila.remover(item.id);
      enviados++;
    } else if (r.erros) {
      await fila.salvar({ ...item, falhou: true });
    } else {
      break; // sessão expirada ou erro temporário do servidor
    }
  }

  const resto = await fila.listar(userId);
  return {
    enviados,
    pendentes: resto.filter((i) => !i.falhou).length,
    falhas: resto.filter((i) => i.falhou).length,
  };
}
