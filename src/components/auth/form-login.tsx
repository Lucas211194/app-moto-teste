"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Input } from "@/components/ui";
import { entrar, type EstadoForm } from "@/lib/auth/actions";
import { BotaoGoogle } from "./botao-google";
import { Aviso, BotaoEnviar, Divisor } from "./partes";

const AVISOS: Record<string, { tom: "info" | "erro" | "sucesso"; texto: string }> = {
  saiu: { tom: "info", texto: "Você saiu da conta." },
  link: {
    tom: "erro",
    texto: "Esse link venceu ou já foi usado. Entre de novo ou peça um novo link.",
  },
  termos: {
    tom: "info",
    texto: "Para usar o app é preciso aceitar os Termos de Uso e a Política de Privacidade.",
  },
};

export function FormLogin() {
  const params = useSearchParams();
  const next = params.get("next");
  const aviso = AVISOS[params.get("aviso") ?? ""];
  const [estado, acao] = useActionState<EstadoForm, FormData>(entrar, {});

  return (
    <div className="grid gap-4">
      {aviso && <Aviso tom={aviso.tom}>{aviso.texto}</Aviso>}

      <BotaoGoogle next={next} />
      <Divisor />

      <form action={acao} className="grid gap-4" noValidate>
        {next && <input type="hidden" name="next" value={next} />}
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
        <div className="grid gap-1.5">
          <Input
            label="Senha"
            name="senha"
            type="password"
            autoComplete="current-password"
            required
            error={estado.erros?.senha}
          />
          <Link
            href="/esqueci-senha"
            className="inline-flex min-h-11 items-center justify-self-end text-caption font-medium text-accent"
          >
            Esqueci minha senha
          </Link>
        </div>

        {estado.mensagem && <Aviso tom="erro">{estado.mensagem}</Aviso>}
        <BotaoEnviar>Entrar</BotaoEnviar>
      </form>

      <p className="text-center text-caption text-ink-muted">
        Ainda não tem conta?{" "}
        <Link
          href="/cadastro"
          className="inline-flex min-h-11 items-center px-1 font-semibold text-accent"
        >
          Criar conta
        </Link>
      </p>
    </div>
  );
}
