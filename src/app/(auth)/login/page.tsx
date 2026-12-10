import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Cabecalho } from "@/components/auth/partes";
import { FormLogin } from "@/components/auth/form-login";
import { ILUSTRACOES } from "@/components/marca";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <>
      <Image
        src={ILUSTRACOES.abastecer}
        alt=""
        width={960}
        height={960}
        priority
        className="mx-auto -mt-4 mb-2 h-44 w-auto"
      />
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
