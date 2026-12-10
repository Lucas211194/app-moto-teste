"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Input } from "@/components/ui";
import { cadastrar, type EstadoForm } from "@/lib/auth/actions";
import { BotaoGoogle } from "./botao-google";
import { Aviso, BotaoEnviar, CaixaTermos, Divisor } from "./partes";

export function FormCadastro() {
  const [estado, acao] = useActionState<EstadoForm, FormData>(cadastrar, {});

  if (estado.ok) {
    return (
      <div className="grid gap-4">
        <Aviso tom="sucesso">{estado.mensagem}</Aviso>
        <p className="text-caption text-ink-muted">
          Não chegou? Confira o spam. O link vale por 24 horas.
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center justify-center px-1 text-center text-body font-semibold text-accent"
        >
          Voltar para o login
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <BotaoGoogle rotulo="Criar conta com Google" />
      <Divisor />

      <form action={acao} className="grid gap-4" noValidate>
        <Input
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={estado.email}
          error={estado.erros?.email}
        />
        <Input
          label="Senha"
          name="senha"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          hint="Pelo menos 8 caracteres, com letras e números."
          error={estado.erros?.senha}
        />
        <Input
          label="Confirme a senha"
          name="confirmacao"
          type="password"
          autoComplete="new-password"
          required
          error={estado.erros?.confirmacao}
        />
        <CaixaTermos erro={estado.erros?.termos} />

        {estado.mensagem && <Aviso tom="erro">{estado.mensagem}</Aviso>}
        <BotaoEnviar>Criar conta</BotaoEnviar>
      </form>

      <p className="text-center text-caption text-ink-muted">
        Já tem conta?{" "}
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center justify-center px-1 font-semibold text-accent"
        >
          Entrar
        </Link>
      </p>
    </div>
  );
}
