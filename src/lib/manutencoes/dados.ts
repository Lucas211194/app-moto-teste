import "server-only";
import type { createClient } from "@/lib/supabase/server";
import type { ItemPlano, Manutencao } from "@/types/dominio";

type Cliente = Awaited<ReturnType<typeof createClient>>;
const num = (v: number | string | null) => (v == null ? null : Number(v));

/** Itens do plano de manutenção do veículo (RLS: só do dono). */
export async function itensDoPlano(supabase: Cliente, veiculoId: string): Promise<ItemPlano[]> {
  const { data } = await supabase
    .from("itens_plano")
    .select(
      "id, veiculo_id, nome, intervalo_km, intervalo_meses, marco_fixo, ultima_data, ultimo_km, ordem",
    )
    .eq("veiculo_id", veiculoId)
    .order("ordem")
    .limit(100);
  return (data ?? []).map((l) => ({
    id: l.id as string,
    veiculoId: l.veiculo_id as string,
    nome: l.nome as string,
    intervaloKm: l.intervalo_km as number | null,
    intervaloMeses: l.intervalo_meses as number | null,
    marcoFixo: l.marco_fixo as boolean,
    ultimaData: l.ultima_data as string | null,
    ultimoKm: l.ultimo_km as number | null,
    ordem: l.ordem as number,
  }));
}

/** Manutenções do veículo, mais recentes primeiro, com os itens do plano de cada uma. */
export async function manutencoesDoVeiculo(
  supabase: Cliente,
  veiculoId: string,
): Promise<Manutencao[]> {
  const { data } = await supabase
    .from("manutencoes")
    .select("id, veiculo_id, data, km, descricao, valor, oficina")
    .eq("veiculo_id", veiculoId)
    .order("data", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500);
  const linhas = data ?? [];
  if (linhas.length === 0) return [];

  const { data: ligacoes } = await supabase
    .from("manutencao_itens")
    .select("manutencao_id, item_plano_id")
    .in(
      "manutencao_id",
      linhas.map((l) => l.id as string),
    );
  const itens = new Map<string, string[]>();
  for (const l of ligacoes ?? []) {
    const lista = itens.get(l.manutencao_id as string) ?? [];
    lista.push(l.item_plano_id as string);
    itens.set(l.manutencao_id as string, lista);
  }

  return linhas.map((l) => ({
    id: l.id as string,
    veiculoId: l.veiculo_id as string,
    data: l.data as string,
    km: l.km as number | null,
    descricao: l.descricao as string | null,
    valor: num(l.valor as number | string | null),
    oficina: l.oficina as string | null,
    itens: itens.get(l.id as string) ?? [],
  }));
}
