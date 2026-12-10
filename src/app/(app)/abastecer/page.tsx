import type { Metadata } from "next";
import { Suspense } from "react";
import { FormAbastecimento } from "@/components/abastecimento/form-abastecimento";
import { Skeleton } from "@/components/ui";
import { hojeNoBrasil } from "@/lib/datas";
import { contextoVeiculo } from "@/lib/veiculos/dados";

export const metadata: Metadata = { title: "Abastecimento" };

export default function AbastecerPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[36rem]" />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  const { usuario, atual, supabase } = await contextoVeiculo();
  if (!atual) return null;

  // Postos já usados pelo próprio usuário (RLS), mais recentes primeiro, sem repetir.
  const { data } = await supabase
    .from("abastecimentos")
    .select("posto")
    .not("posto", "is", null)
    .order("created_at", { ascending: false })
    .limit(60);
  const postos = [...new Set((data ?? []).map((l) => String(l.posto)))].slice(0, 8);

  return (
    <FormAbastecimento
      veiculo={{ id: atual.id, nome: atual.nome, kmAtual: atual.kmAtual }}
      postos={postos}
      hoje={hojeNoBrasil()}
      userId={usuario.id}
    />
  );
}
