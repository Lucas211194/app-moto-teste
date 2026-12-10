import type { Metadata } from "next";
import { Suspense } from "react";
import { FormManutencao } from "@/components/manutencao/form-manutencao";
import { Skeleton } from "@/components/ui";
import { porUrgencia, situacaoItem } from "@/lib/calculos";
import { hojeNoBrasil } from "@/lib/datas";
import { itensDoPlano, manutencoesDoVeiculo } from "@/lib/manutencoes/dados";
import { ROTULO_STATUS } from "@/lib/manutencoes/texto";
import { contextoVeiculo } from "@/lib/veiculos/dados";

export const metadata: Metadata = { title: "Registrar manutenção" };

export default function NovaManutencaoPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[36rem]" />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  const { atual, supabase } = await contextoVeiculo();
  if (!atual) return null;

  const [itens, manutencoes] = await Promise.all([
    itensDoPlano(supabase, atual.id),
    manutencoesDoVeiculo(supabase, atual.id),
  ]);
  const hoje = hojeNoBrasil();
  const lista = itens
    .map((item) => ({ item, s: situacaoItem(item, manutencoes, atual.kmAtual, hoje) }))
    .sort((a, b) => porUrgencia(a.s, b.s))
    .map(({ item, s }) => ({
      id: item.id,
      nome: item.nome,
      status: ROTULO_STATUS[s.status].texto,
      tom: ROTULO_STATUS[s.status].tom,
    }));
  const oficinas = [
    ...new Set(manutencoes.map((m) => m.oficina).filter((o): o is string => !!o)),
  ].slice(0, 8);

  return (
    <FormManutencao
      veiculo={{ id: atual.id, nome: atual.nome, kmAtual: atual.kmAtual }}
      itens={lista}
      oficinas={oficinas}
      hoje={hoje}
    />
  );
}
