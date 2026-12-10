"use client";

import Link from "next/link";
import { useId } from "react";
import { useFormStatus } from "react-dom";
import { Button, IconeTom } from "@/components/ui";
import { cn } from "@/lib/cn";

/** Título e subtítulo das telas de conta. */
export function Cabecalho({ titulo, texto }: { titulo: string; texto?: string }) {
  return (
    <div className="mb-6 grid gap-1.5">
      <h1 className="text-display font-semibold tracking-tight">{titulo}</h1>
      {texto && <p className="text-body text-ink-muted">{texto}</p>}
    </div>
  );
}

/** Mensagem de retorno do formulário (erro geral ou sucesso). */
export function Aviso({
  tom,
  children,
}: {
  tom: "erro" | "sucesso" | "info";
  children: React.ReactNode;
}) {
  return (
    <p
      role={tom === "erro" ? "alert" : "status"}
      className={cn(
        "flex gap-2.5 rounded-control px-3.5 py-3 text-caption",
        tom === "erro" && "bg-danger-soft text-danger",
        tom === "sucesso" && "bg-success-soft text-success",
        tom === "info" && "bg-surface-2 text-ink",
      )}
    >
      <IconeTom
        tone={tom === "erro" ? "danger" : tom === "sucesso" ? "success" : "neutral"}
        className="mt-0.5 size-4"
      />
      <span>{children}</span>
    </p>
  );
}

/** Botão de envio que mostra o carregamento enquanto a Server Action roda. */
export function BotaoEnviar({
  children,
  variant = "primary",
}: {
  children: React.ReactNode;
  variant?: "primary" | "accent";
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" variant={variant} loading={pending}>
      {children}
    </Button>
  );
}

/** Caixa obrigatória de aceite dos Termos de Uso e da Política de Privacidade. */
export function CaixaTermos({ erro }: { erro?: string }) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label
        htmlFor={id}
        className="flex min-h-11 items-start gap-3 py-1 text-caption leading-snug"
      >
        <input
          id={id}
          name="termos"
          type="checkbox"
          required
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? `${id}-msg` : undefined}
          className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]"
        />
        <span>
          Li e aceito os{" "}
          <Link
            href="/termos"
            target="_blank"
            className="font-medium text-accent underline underline-offset-2"
          >
            Termos de Uso
          </Link>{" "}
          e a{" "}
          <Link
            href="/privacidade"
            target="_blank"
            className="font-medium text-accent underline underline-offset-2"
          >
            Política de Privacidade
          </Link>
          .
        </span>
      </label>
      {erro && (
        <p id={`${id}-msg`} role="alert" className="text-caption text-danger">
          {erro}
        </p>
      )}
    </div>
  );
}

/** Linha "ou" entre o login com Google e o formulário. */
export function Divisor() {
  return (
    <div className="my-5 flex items-center gap-3 text-caption text-ink-muted" aria-hidden>
      <span className="h-px flex-1 bg-line" />
      ou
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
