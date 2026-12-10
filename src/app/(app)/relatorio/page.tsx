import type { Metadata } from "next";
import { Suspense } from "react";
import { RelatorioVeiculo } from "@/components/relatorio/relatorio-veiculo";
import { Skeleton } from "@/components/ui";
import { calcularConsumo } from "@/lib/calculos";
import { hojeNoBrasil } from "@/lib/datas";
import { abastecimentosDoVeiculo, contextoVeiculo } from "@/lib/veiculos/dados";

export const metadata: Metadata = { title: "Histórico do veículo" };

/**
 * Relatório de manutenção do veículo atual: limpo na tela e pronto para
 * "Salvar como PDF" (útil para mostrar o histórico na hora de vender).
 */
export default function RelatorioPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[40rem]" />}>
      <Relatorio />
    </Suspense>
  );
}

interface LinhaManutencao {
  id: string;
  data: string;
  km: number | null;
  descricao: string | null;
  valor: number | string | null;
  oficina: string | null;
}

async function Relatorio() {
  const { atual, supabase } = await contextoVeiculo();
  if (!atual) return null;

  const [{ data: linhas }, abastecimentos] = await Promise.all([
    supabase
      .from("manutencoes")
      .select("id, data, km, descricao, valor, oficina")
      .eq("veiculo_id", atual.id)
      .order("data", { ascending: false })
      .limit(500),
    abastecimentosDoVeiculo(supabase, atual.id),
  ]);
  const manutencoes = (linhas ?? []) as LinhaManutencao[];

  // Itens do plano feitos em cada manutenção (duas consultas simples, sob RLS).
  const itensPorManutencao = new Map<string, string[]>();
  if (manutencoes.length > 0) {
    const { data: ligacoes } = await supabase
      .from("manutencao_itens")
      .select("manutencao_id, item_plano_id")
      .in(
        "manutencao_id",
        manutencoes.map((m) => m.id),
      );
    const idsItens = [...new Set((ligacoes ?? []).map((l) => l.item_plano_id as string))];
    const { data: itens } = idsItens.length
      ? await supabase.from("itens_plano").select("id, nome").in("id", idsItens)
      : { data: [] };
    const nomes = new Map((itens ?? []).map((i) => [i.id as string, i.nome as string]));
    for (const l of ligacoes ?? []) {
      const nome = nomes.get(l.item_plano_id as string);
      if (!nome) continue;
      const lista = itensPorManutencao.get(l.manutencao_id as string) ?? [];
      lista.push(nome);
      itensPorManutencao.set(l.manutencao_id as string, lista);
    }
  }

  return (
    <RelatorioVeiculo
      veiculo={atual}
      hoje={hojeNoBrasil()}
      media={calcularConsumo(abastecimentos).media}
      manutencoes={manutencoes.map((m) => ({
        id: m.id,
        data: m.data,
        km: m.km,
        descricao: m.descricao,
        valor: m.valor == null ? null : Number(m.valor),
        oficina: m.oficina,
        itens: itensPorManutencao.get(m.id) ?? [],
      }))}
    />
  );
}
