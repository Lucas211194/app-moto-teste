"use client";

import { useCallback, useSyncExternalStore } from "react";
import { CHAVE, PADRAO, atributos, normalizar, type Preferencias } from "./preferencias";

const EVENTO = "rodagem:acessibilidade";

function ler(): Preferencias {
  try {
    return normalizar(JSON.parse(localStorage.getItem(CHAVE) ?? "{}"));
  } catch {
    return PADRAO;
  }
}

let cache: { bruto: string | null; valor: Preferencias } = { bruto: null, valor: PADRAO };
function instantaneo(): Preferencias {
  let bruto: string | null = null;
  try {
    bruto = localStorage.getItem(CHAVE);
  } catch {
    /* modo privado */
  }
  if (bruto !== cache.bruto) cache = { bruto, valor: ler() };
  return cache.valor;
}

function assinar(aoMudar: () => void) {
  window.addEventListener(EVENTO, aoMudar);
  window.addEventListener("storage", aoMudar);
  return () => {
    window.removeEventListener(EVENTO, aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}

/** Aplica no <html> e guarda no aparelho. */
export function aplicarPreferencias(p: Preferencias) {
  for (const [k, v] of Object.entries(atributos(p))) document.documentElement.setAttribute(k, v);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p));
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function usePreferencias() {
  const prefs = useSyncExternalStore(assinar, instantaneo, () => PADRAO);
  const mudar = useCallback(<K extends keyof Preferencias>(k: K, v: Preferencias[K]) => {
    aplicarPreferencias({ ...instantaneo(), [k]: v });
  }, []);
  const restaurar = useCallback(() => aplicarPreferencias(PADRAO), []);
  return { prefs, mudar, restaurar };
}
