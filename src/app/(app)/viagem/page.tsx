import type { Metadata } from "next";
import { Suspense } from "react";
import { FormViagem } from "@/components/viagem/form-viagem";
import { Skeleton } from "@/components/ui";
import { calcularConsumo, estimarAutonomia } from "@/lib/calculos";
import { abastecimentosDoVeiculo, contextoVeiculo } from "@/lib/veiculos/dados";

export const metadata: Metadata = { title: "Viagem" };

export default function ViagemPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[36rem]" />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  const { atual, supabase } = await contextoVeiculo();
  if (!atual) return null;

  const abastecimentos = await abastecimentosDoVeiculo(supabase, atual.id);
  const media = calcularConsumo(abastecimentos).media;
  const autonomia = estimarAutonomia(abastecimentos, atual.kmAtual, atual.capacidadeTanque);
  const ultimoPreco = abastecimentos.find((a) => a.precoLitro != null)?.precoLitro ?? null;

  return (
    <FormViagem
      veiculo={{ nome: atual.nome, tipo: atual.tipo }}
      consumo={media}
      capacidade={atual.capacidadeTanque}
      preco={ultimoPreco}
      litrosAgora={autonomia?.litros ?? null}
    />
  );
}
