import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FluxoBoasVindas } from "@/components/boas-vindas/fluxo";
import { Skeleton } from "@/components/ui";
import { ROTA_ACEITE, ROTA_INICIAL, ROTA_LOGIN } from "@/lib/auth/rotas";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Boas-vindas" };

export default function BoasVindasPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(ROTA_LOGIN);

  const [{ data: perfil }, { count }] = await Promise.all([
    supabase
      .from("profiles")
      .select("nome, cidade, uf, termos_aceitos_em")
      .eq("user_id", data.user.id)
      .maybeSingle(),
    supabase.from("veiculos").select("id", { count: "exact", head: true }),
  ]);

  if (!perfil?.termos_aceitos_em) redirect(ROTA_ACEITE);
  // Quem já tem veículo já passou por aqui.
  if ((count ?? 0) > 0) redirect(ROTA_INICIAL);

  return (
    <FluxoBoasVindas nome={perfil.nome ?? ""} cidade={perfil.cidade ?? ""} uf={perfil.uf ?? ""} />
  );
}
