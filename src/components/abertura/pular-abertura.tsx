"use client";

import { useEffect } from "react";

/** Um toque, clique ou tecla encerra a abertura na hora. */
export function PularAbertura() {
  useEffect(() => {
    const abertura = document.querySelector<HTMLElement>(".abertura");
    if (!abertura) return;
    const pular = () => abertura.setAttribute("data-pulou", "");
    window.addEventListener("pointerdown", pular, { once: true });
    window.addEventListener("keydown", pular, { once: true });
    return () => {
      window.removeEventListener("pointerdown", pular);
      window.removeEventListener("keydown", pular);
    };
  }, []);
  return null;
}
