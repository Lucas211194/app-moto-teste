import type { Metadata } from "next";
import { Suspense } from "react";
import { Cabecalho } from "@/components/auth/partes";
import { FormLogin } from "@/components/auth/form-login";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <>
      <Cabecalho
        titulo="Entrar"
        texto="Abastecimentos, manutenção e revisões dos seus veículos num lugar só."
      />
      <Suspense>
        <FormLogin />
      </Suspense>
    </>
  );
}
