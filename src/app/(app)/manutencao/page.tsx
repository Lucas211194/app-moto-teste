import type { Metadata } from "next";
import { Suspense } from "react";
import { PainelManutencao } from "@/components/manutencao/painel";
import { Skeleton } from "@/components/ui";
import { porUrgencia, situacaoItem } from "@/lib/calculos";
import { hojeNoBrasil } from "@/lib/datas";
import { itensDoPlano, manutencoesDoVeiculo } from "@/lib/manutencoes/dados";
import { contextoVeiculo } from "@/lib/veiculos/dados";

export const metadata: Metadata = { title: "Manutenção" };

export default function ManutencaoPage({ searchParams }: PageProps<"/manutencao">) {
  return (
    <Suspense fallback={<Skeleton className="h-[32rem]" />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: Pick<PageProps<"/manutencao">, "searchParams">) {
  const [{ atual, supabase }, params] = await Promise.all([contextoVeiculo(), searchParams]);
  if (!atual) return null;

  const [itens, manutencoes] = await Promise.all([
    itensDoPlano(supabase, atual.id),
    manutencoesDoVeiculo(supabase, atual.id),
  ]);
  const hoje = hojeNoBrasil();
  const situacoes = itens
    .map((item) => ({ item, s: situacaoItem(item, manutencoes, atual.kmAtual, hoje) }))
    .sort((a, b) => porUrgencia(a.s, b.s));
  const nomes = new Map(itens.map((i) => [i.id, i.nome]));
  const urgentes = situacoes.filter((x) => x.s.status === "vencido" || x.s.status === "em-breve");

  return (
    <PainelManutencao
      veiculo={{ nome: atual.nome, kmAtual: atual.kmAtual }}
      situacoes={situacoes.map(({ item, s }) => ({ id: item.id, nome: item.nome, s }))}
      manutencoes={manutencoes.slice(0, 10)}
      nomes={Object.fromEntries(nomes)}
      salvo={params.salvo === "1"}
      urgentes={urgentes.length}
    />
  );
}
