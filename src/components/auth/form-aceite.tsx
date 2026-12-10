"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui";
import { aceitarTermos, recusarTermos, type EstadoForm } from "@/lib/auth/actions";
import { Aviso, BotaoEnviar, CaixaTermos } from "./partes";

export function FormAceite() {
  const next = useSearchParams().get("next");
  const [estado, acao] = useActionState<EstadoForm, FormData>(aceitarTermos, {});

  return (
    <div className="grid gap-3">
      <form action={acao} className="grid gap-4" noValidate>
        {next && <input type="hidden" name="next" value={next} />}
        <CaixaTermos erro={estado.erros?.termos} />
        {estado.mensagem && <Aviso tom="erro">{estado.mensagem}</Aviso>}
        <BotaoEnviar>Continuar</BotaoEnviar>
      </form>
      <form action={recusarTermos}>
        <Button type="submit" variant="ghost" size="lg">
          Agora não, sair
        </Button>
      </form>
    </div>
  );
}
