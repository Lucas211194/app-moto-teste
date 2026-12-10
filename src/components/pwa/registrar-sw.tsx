"use client";

import { useEffect } from "react";

/** Registra o service worker (só em produção: no dev ele atrapalharia o recarregamento). */
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
  }, []);
  return null;
}

/** Apaga o que o app guardou no aparelho (caches e fila offline). Usado ao sair. */
export async function limparDadosLocais() {
  try {
    const { filaIDB } = await import("@/lib/offline/fila-idb");
    await filaIDB.limpar();
  } catch {
    /* IndexedDB indisponível: nada a limpar */
  }
  if ("caches" in window) {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter((n) => n.startsWith("rodagem-")).map((n) => caches.delete(n)));
  }
}
