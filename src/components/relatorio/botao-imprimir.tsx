"use client";

import { Button } from "@/components/ui";

/** Abre a impressão do navegador; no celular, "Salvar como PDF" está lá. */
export function BotaoImprimir() {
  return (
    <Button size="lg" variant="accent" onClick={() => window.print()} className="print:hidden">
      Salvar em PDF ou imprimir
    </Button>
  );
}
