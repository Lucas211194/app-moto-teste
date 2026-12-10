import type { Metadata } from "next";
import { Cabecalho } from "@/components/auth/partes";
import { FormCadastro } from "@/components/auth/form-cadastro";

export const metadata: Metadata = { title: "Criar conta" };

export default function CadastroPage() {
  return (
    <>
      <Cabecalho titulo="Criar conta" texto="Grátis e sem anúncios. Leva menos de um minuto." />
      <FormCadastro />
    </>
  );
}
