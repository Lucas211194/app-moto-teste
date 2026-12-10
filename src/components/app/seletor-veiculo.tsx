"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SilhuetaVeiculo } from "@/components/marca";
import { Sheet } from "@/components/ui";
import { cn } from "@/lib/cn";
import { escolherVeiculo } from "@/lib/veiculos/actions";
import type { TipoVeiculo } from "@/types/dominio";

export interface OpcaoVeiculo {
  id: string;
  tipo: TipoVeiculo;
  nome: string;
  placa: string | null;
}

export function IconeVeiculo({ tipo, className }: { tipo: TipoVeiculo; className?: string }) {
  if (tipo === "outro") {
    return (
      <svg viewBox="0 0 48 32" className={className} fill="none" aria-hidden>
        <path
          d="M4 22V10a2 2 0 0 1 2-2h22v14M28 12h8l6 6v4h-2M4 22h3m10 0h14"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="23" r="4" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="36" cy="23" r="4" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    );
  }
  return <SilhuetaVeiculo tipo={tipo} className={className} />;
}

/** Botão no cabeçalho com o veículo atual; abre a lista para trocar. */
export function SeletorVeiculo({
  veiculos,
  atualId,
}: {
  veiculos: OpcaoVeiculo[];
  atualId: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [pendente, iniciar] = useTransition();
  const router = useRouter();
  const atual = veiculos.find((v) => v.id === atualId) ?? veiculos[0];
  if (!atual) return null;

  function escolher(id: string) {
    if (id === atualId) return setAberto(false);
    iniciar(async () => {
      const r = await escolherVeiculo({ veiculoId: id });
      setAberto(false);
      if (r.ok) router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        disabled={veiculos.length < 2}
        aria-haspopup="dialog"
        className={cn(
          "ml-auto flex min-h-11 max-w-full min-w-0 items-center gap-2 rounded-full border border-line bg-surface py-1.5 pr-3 pl-2 text-left",
          "transition-shadow enabled:hover:shadow-soft disabled:cursor-default",
          pendente && "opacity-60",
        )}
      >
        <IconeVeiculo tipo={atual.tipo} className="h-6 w-9 shrink-0 text-accent" />
        <span className="line-clamp-2 text-caption leading-tight font-semibold break-words">
          {atual.nome}
        </span>
        {veiculos.length > 1 && (
          <svg viewBox="0 0 20 20" className="size-4 shrink-0 text-ink-muted" aria-hidden>
            <path
              d="m5 7.5 5 5 5-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
        {veiculos.length > 1 && <span className="sr-only">Trocar de veículo</span>}
      </button>

      <Sheet open={aberto} onClose={() => setAberto(false)} title="Seus veículos">
        <ul className="grid gap-2">
          {veiculos.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => escolher(v.id)}
                aria-current={v.id === atualId ? "true" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-card border bg-surface p-3 text-left transition-colors",
                  v.id === atualId ? "border-accent" : "border-line hover:border-ink-muted/40",
                )}
              >
                <IconeVeiculo tipo={v.tipo} className="h-8 w-12 shrink-0 text-accent" />
                <span className="grid min-w-0">
                  <span className="truncate font-semibold">{v.nome}</span>
                  {v.placa && <span className="text-caption text-ink-muted">{v.placa}</span>}
                </span>
                {v.id === atualId && (
                  <span className="ml-auto text-caption font-semibold text-accent">Atual</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
