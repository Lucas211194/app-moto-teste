import type { Metadata } from "next";
import { Cabecalho } from "@/components/auth/partes";
import { FormEsqueci } from "@/components/auth/form-senha";

export const metadata: Metadata = { title: "Esqueci minha senha" };

export default function EsqueciSenhaPage() {
  return (
    <>
      <Cabecalho
        titulo="Esqueci minha senha"
        texto="Informe o e-mail da conta. Vamos enviar um link para você criar uma senha nova."
      />
      <FormEsqueci />
    </>
  );
}
