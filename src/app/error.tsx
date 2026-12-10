"use client";

import { Button } from "@/components/ui";

/**
 * Tela para erros inesperados. Mostra só uma mensagem genérica: detalhes do
 * erro (mensagem, stack, dados do banco) nunca aparecem para o usuário.
 * O código `digest` liga o aviso ao log do servidor, sem expor nada.
 */
export default function Erro({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-5">
      <h1 className="text-display font-semibold">Algo deu errado</h1>
      <p className="text-body text-ink-muted">
        Não foi possível carregar esta tela. Tente de novo em instantes.
      </p>
      {error.digest && <p className="text-caption text-ink-muted">Código: {error.digest}</p>}
      <Button size="lg" onClick={reset}>
        Tentar de novo
      </Button>
    </main>
  );
}
