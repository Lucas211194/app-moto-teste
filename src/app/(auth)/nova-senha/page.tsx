import type { Metadata } from "next";
import { Cabecalho } from "@/components/auth/partes";
import { FormNovaSenha } from "@/components/auth/form-senha";

export const metadata: Metadata = { title: "Nova senha" };

export default function NovaSenhaPage() {
  return (
    <>
      <Cabecalho
        titulo="Nova senha"
        texto="Escolha a senha que você vai usar daqui para a frente."
      />
      <FormNovaSenha />
    </>
  );
}
