import type { Fila, ItemFila } from "./sincronizar";

/**
 * Fila de abastecimentos feitos sem sinal, no IndexedDB do aparelho.
 * Guarda só o necessário para enviar depois e é apagada ao enviar ou ao sair
 * da conta. Nada de token ou senha aqui.
 */
const BANCO = "rodagem";
const LOJA = "fila-abastecimentos";

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, erro) => {
    const req = indexedDB.open(BANCO, 1);
    req.onupgradeneeded = () => {
      const loja = req.result.createObjectStore(LOJA, { keyPath: "id" });
      loja.createIndex("userId", "userId");
    };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => erro(req.error);
  });
}

async function operar<T>(
  modo: IDBTransactionMode,
  fazer: (loja: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await abrir();
  try {
    return await new Promise<T>((ok, erro) => {
      const req = fazer(db.transaction(LOJA, modo).objectStore(LOJA));
      req.onsuccess = () => ok(req.result);
      req.onerror = () => erro(req.error);
    });
  } finally {
    db.close();
  }
}

export const filaIDB: Fila & { limpar(): Promise<void> } = {
  listar: (userId) =>
    operar("readonly", (l) => l.index("userId").getAll(userId) as IDBRequest<ItemFila[]>),
  salvar: async (item) => void (await operar("readwrite", (l) => l.put(item))),
  remover: async (id) => void (await operar("readwrite", (l) => l.delete(id))),
  limpar: async () => void (await operar("readwrite", (l) => l.clear())),
};

/** Avisa a tela (banner de pendências) que a fila mudou. */
export const EVENTO_FILA = "rodagem:fila";
export function avisarMudancaFila() {
  window.dispatchEvent(new Event(EVENTO_FILA));
}
