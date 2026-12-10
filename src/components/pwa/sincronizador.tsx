"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { registrarAbastecimento } from "@/lib/abastecimentos/actions";
import { EVENTO_FILA, filaIDB } from "@/lib/offline/fila-idb";
import { sincronizar, type ResumoSync } from "@/lib/offline/sincronizar";

/**
 * Envia a fila offline quando o app abre, quando a conexão volta e quando a
 * pessoa volta para o app. Mostra uma faixa discreta enquanto houver pendências.
 */
export function Sincronizador({ userId }: { userId: string }) {
  const router = useRouter();
  const [resumo, setResumo] = useState<ResumoSync>({ enviados: 0, pendentes: 0, falhas: 0 });
  const [enviando, setEnviando] = useState(false);
  const rodando = useRef(false);

  const contar = useCallback(async () => {
    try {
      const itens = await filaIDB.listar(userId);
      setResumo((r) => ({
        ...r,
        pendentes: itens.filter((i) => !i.falhou).length,
        falhas: itens.filter((i) => i.falhou).length,
      }));
    } catch {
      /* sem IndexedDB */
    }
  }, [userId]);

  const rodar = useCallback(async () => {
    if (rodando.current || !navigator.onLine) return contar();
    rodando.current = true;
    try {
      const itens = await filaIDB.listar(userId);
      if (itens.some((i) => !i.falhou)) {
        setEnviando(true);
        const r = await sincronizar(filaIDB, userId, registrarAbastecimento);
        setResumo(r);
        if (r.enviados > 0) router.refresh();
      } else {
        await contar();
      }
    } catch {
      /* tenta de novo no próximo gatilho */
    } finally {
      rodando.current = false;
      setEnviando(false);
    }
  }, [userId, router, contar]);

  useEffect(() => {
    // Primeira tentativa logo depois de montar (fora do ciclo de render).
    const inicial = window.setTimeout(() => void rodar(), 0);
    const aoVoltar = () => document.visibilityState === "visible" && void rodar();
    window.addEventListener("online", rodar);
    window.addEventListener(EVENTO_FILA, rodar);
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      window.clearTimeout(inicial);
      window.removeEventListener("online", rodar);
      window.removeEventListener(EVENTO_FILA, rodar);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [rodar]);

  async function descartarFalhas() {
    const itens = await filaIDB.listar(userId);
    await Promise.all(itens.filter((i) => i.falhou).map((i) => filaIDB.remover(i.id)));
    await contar();
  }

  if (resumo.pendentes === 0 && resumo.falhas === 0) return null;

  return (
    <div
      role="status"
      className="mb-4 grid gap-1 rounded-card bg-warning-soft px-4 py-3 text-caption print:hidden"
    >
      {resumo.pendentes > 0 && (
        <p>
          {enviando
            ? "Enviando abastecimentos guardados…"
            : `${resumo.pendentes} ${resumo.pendentes === 1 ? "abastecimento guardado" : "abastecimentos guardados"} no aparelho. Enviamos quando o sinal voltar.`}
        </p>
      )}
      {resumo.falhas > 0 && (
        <p>
          {resumo.falhas === 1
            ? "1 registro guardado tem"
            : `${resumo.falhas} registros guardados têm`}{" "}
          dados que o servidor recusou.{" "}
          <button
            type="button"
            onClick={descartarFalhas}
            className="font-semibold underline underline-offset-2"
          >
            Descartar
          </button>
        </p>
      )}
    </div>
  );
}
