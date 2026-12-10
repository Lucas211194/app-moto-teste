"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { sair } from "@/lib/auth/actions";
import { filaIDB } from "@/lib/offline/fila-idb";
import { limparDadosLocais } from "./registrar-sw";

/**
 * Sair da conta apagando o que ficou no aparelho (fila offline e páginas em cache).
 * Se houver abastecimentos não enviados, pede um segundo toque.
 */
export function BotaoSair({ userId }: { userId: string }) {
  const [pendentes, setPendentes] = useState<number | null>(null);
  const [saindo, setSaindo] = useState(false);

  async function aoClicar() {
    if (pendentes === null) {
      const n = await filaIDB
        .listar(userId)
        .then((i) => i.length)
        .catch(() => 0);
      if (n > 0) return setPendentes(n);
    }
    setSaindo(true);
    await limparDadosLocais();
    await sair();
  }

  return (
    <div className="grid justify-items-center gap-2">
      {pendentes ? (
        <p className="text-center text-caption text-warning">
          {pendentes}{" "}
          {pendentes === 1
            ? "abastecimento ainda não foi enviado"
            : "abastecimentos ainda não foram enviados"}
          . Sair agora apaga do aparelho. Toque de novo para sair mesmo assim.
        </p>
      ) : null}
      <Button type="button" variant="ghost" loading={saindo} onClick={aoClicar}>
        Sair da conta
      </Button>
    </div>
  );
}
