import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Cabecalho } from "@/components/auth/partes";
import { FormAceite } from "@/components/auth/form-aceite";
import { ROTA_INICIAL, ROTA_LOGIN } from "@/lib/auth/rotas";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Antes de começar" };

export default function AceitarTermosPage() {
  return (
    <>
      <Cabecalho
        titulo="Antes de começar"
        texto="Para usar o Minha Moto, leia e aceite os Termos de Uso e a Política de Privacidade. Eles explicam quais dados guardamos e por quê."
      />
      <Suspense>
        <SoSemAceite>
          <FormAceite />
        </SoSemAceite>
      </Suspense>
    </>
  );
}

/** Quem já aceitou não precisa ver esta tela de novo. */
async function SoSemAceite({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(ROTA_LOGIN);

  const { data: perfil } = await supabase
    .from("profiles")
    .select("termos_aceitos_em")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (perfil?.termos_aceitos_em) redirect(ROTA_INICIAL);

  return children;
}
