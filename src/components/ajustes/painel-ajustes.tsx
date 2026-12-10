"use client";

import { useRouter } from "next/navigation";
import { Button, Progress, StatusTag } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Preferencias } from "@/lib/acessibilidade/preferencias";
import { usePreferencias } from "@/lib/acessibilidade/use-preferencias";

interface Opcao<V extends string> {
  valor: V;
  rotulo: string;
  detalhe?: string;
}

const GRUPOS: {
  [K in keyof Preferencias]: { titulo: string; ajuda: string; opcoes: Opcao<Preferencias[K]>[] };
} = {
  texto: {
    titulo: "Tamanho do texto",
    ajuda: "Aumenta letras, botões e espaços de todas as telas.",
    opcoes: [
      { valor: "normal", rotulo: "Normal" },
      { valor: "grande", rotulo: "Grande" },
      { valor: "muito-grande", rotulo: "Muito grande" },
    ],
  },
  contraste: {
    titulo: "Contraste",
    ajuda: "Textos e bordas mais escuros (ou mais claros no modo escuro). Links sublinhados.",
    opcoes: [
      { valor: "normal", rotulo: "Normal" },
      { valor: "alto", rotulo: "Alto" },
    ],
  },
  cores: {
    titulo: "Cores dos avisos",
    ajuda: "Para quem confunde verde e vermelho. Os avisos também têm ícone e texto.",
    opcoes: [
      { valor: "padrao", rotulo: "Padrão" },
      { valor: "daltonismo", rotulo: "Para daltonismo", detalhe: "azul, laranja e vermelhão" },
    ],
  },
  alvos: {
    titulo: "Botões",
    ajuda: "Áreas de toque maiores, mais fáceis para dedos menos firmes.",
    opcoes: [
      { valor: "normal", rotulo: "Normais" },
      { valor: "grandes", rotulo: "Maiores" },
    ],
  },
  mao: {
    titulo: "Mão que segura o celular",
    ajuda:
      "Os botões principais ficam embaixo, perto do polegar. Para canhotos, a barra do rodapé é espelhada.",
    opcoes: [
      { valor: "direita", rotulo: "Direita" },
      { valor: "esquerda", rotulo: "Esquerda" },
    ],
  },
  animacao: {
    titulo: "Animações",
    ajuda: "Desligue se o movimento incomodar ou causar enjoo.",
    opcoes: [
      { valor: "sistema", rotulo: "Como no celular" },
      { valor: "reduzida", rotulo: "Desligadas" },
    ],
  },
};

/**
 * Ajustes de leitura e uso. Valem na hora e ficam só neste aparelho.
 */
export function PainelAjustes() {
  const { prefs, mudar, restaurar } = usePreferencias();
  const router = useRouter();

  return (
    <div className="grid gap-6">
      <div className="grid gap-1.5">
        <button
          type="button"
          onClick={() => (history.length > 1 ? router.back() : router.push("/"))}
          className="inline-flex min-h-11 items-center justify-self-start text-caption font-semibold text-accent underline-offset-4 hover:underline"
        >
          ← Voltar
        </button>
        <h1 className="text-display font-semibold tracking-tight">Ajustes</h1>
        <p className="text-body text-ink-muted">
          Deixe o app do seu jeito. Vale na hora e fica guardado só neste aparelho.
        </p>
      </div>

      <Previa />

      {(Object.keys(GRUPOS) as (keyof Preferencias)[]).map((chave) => (
        <Grupo
          key={chave}
          nome={chave}
          {...GRUPOS[chave]}
          valor={prefs[chave]}
          aoMudar={(v) => mudar(chave, v as never)}
        />
      ))}

      <Button variant="secondary" size="lg" onClick={restaurar}>
        Voltar ao padrão
      </Button>
    </div>
  );
}

function Grupo({
  nome,
  titulo,
  ajuda,
  opcoes,
  valor,
  aoMudar,
}: {
  nome: string;
  titulo: string;
  ajuda: string;
  opcoes: Opcao<string>[];
  valor: string;
  aoMudar: (v: string) => void;
}) {
  return (
    <fieldset className="grid gap-2.5">
      <legend className="text-body font-semibold">{titulo}</legend>
      <p className="-mt-1 text-caption text-ink-muted">{ajuda}</p>
      <div className={cn("grid gap-2", opcoes.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {opcoes.map((o) => {
          const ativo = valor === o.valor;
          return (
            <label
              key={o.valor}
              className={cn(
                "relative grid min-h-[max(3.25rem,var(--alvo-min))] cursor-pointer place-items-center rounded-control border-2 bg-surface px-2 py-2 text-center transition-colors",
                "has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-accent/25",
                ativo ? "border-accent" : "border-line",
              )}
            >
              <input
                type="radio"
                name={nome}
                value={o.valor}
                checked={ativo}
                onChange={() => aoMudar(o.valor)}
                className="sr-only"
              />
              <span className="grid gap-0.5">
                <span
                  className={cn("text-body font-semibold", ativo ? "text-ink" : "text-ink-muted")}
                >
                  {ativo && <span aria-hidden>✓ </span>}
                  {o.rotulo}
                </span>
                {o.detalhe && <span className="text-caption text-ink-muted">{o.detalhe}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Amostra para ver o efeito dos ajustes na hora. */
function Previa() {
  return (
    <section aria-label="Prévia" className="grid gap-3 rounded-card bg-surface p-4 shadow-soft">
      <p className="text-caption font-semibold tracking-[0.12em] text-accent uppercase">Prévia</p>
      <p className="text-body">Troca de óleo do motor</p>
      <div className="flex flex-wrap gap-2">
        <StatusTag tone="success">Em dia</StatusTag>
        <StatusTag tone="warning">Perto</StatusTag>
        <StatusTag tone="danger">Vencida</StatusTag>
      </div>
      <Progress value={0.62} tone="success" label="Exemplo de barra de autonomia" />
      <p className="text-caption text-ink-muted">Próxima troca em 1.200 km ou em 3 meses.</p>
    </section>
  );
}
