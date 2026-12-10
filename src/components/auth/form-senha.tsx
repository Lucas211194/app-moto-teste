"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Input } from "@/components/ui";
import { definirNovaSenha, pedirNovaSenha, type EstadoForm } from "@/lib/auth/actions";
import { Aviso, BotaoEnviar } from "./partes";

/** Pede o link de nova senha por e-mail. */
export function FormEsqueci() {
  const [estado, acao] = useActionState<EstadoForm, FormData>(pedirNovaSenha, {});

  if (estado.ok) {
    return (
      <div className="grid gap-4">
        <Aviso tom="sucesso">{estado.mensagem}</Aviso>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center justify-center text-center text-body font-semibold text-accent"
        >
          Voltar para o login
        </Link>
      </div>
    );
  }

  return (
    <form action={acao} className="grid gap-4" noValidate>
      <Input
        label="E-mail da conta"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={estado.email}
        error={estado.erros?.email}
      />
      {estado.mensagem && <Aviso tom="erro">{estado.mensagem}</Aviso>}
      <BotaoEnviar>Enviar link</BotaoEnviar>
      <Link
        href="/login"
        className="inline-flex min-h-11 items-center justify-center text-center text-caption font-semibold text-accent"
      >
        Voltar para o login
      </Link>
    </form>
  );
}

/** Define a nova senha depois de abrir o link do e-mail. */
export function FormNovaSenha() {
  const [estado, acao] = useActionState<EstadoForm, FormData>(definirNovaSenha, {});

  return (
    <form action={acao} className="grid gap-4" noValidate>
      <Input
        label="Nova senha"
        name="senha"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="Pelo menos 8 caracteres, com letras e números."
        error={estado.erros?.senha}
      />
      <Input
        label="Confirme a nova senha"
        name="confirmacao"
        type="password"
        autoComplete="new-password"
        required
        error={estado.erros?.confirmacao}
      />
      {estado.mensagem && <Aviso tom="erro">{estado.mensagem}</Aviso>}
      <BotaoEnviar>Salvar nova senha</BotaoEnviar>
    </form>
  );
}
