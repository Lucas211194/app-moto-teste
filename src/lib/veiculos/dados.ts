import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { exigirUsuario } from "@/lib/auth/sessao";
import { createClient } from "@/lib/supabase/server";
import type { Abastecimento, TipoVeiculo, Veiculo } from "@/types/dominio";

/** Cookie com o veículo escolhido no seletor (só o id; o dono é conferido no banco). */
export const COOKIE_VEICULO = "rodagem_veiculo";

const COLUNAS_VEICULO = "id, tipo, nome, placa, km_atual, capacidade_tanque, foto_path";

interface LinhaVeiculo {
  id: string;
  tipo: TipoVeiculo;
  nome: string;
  placa: string | null;
  km_atual: number | null;
  capacidade_tanque: number | string | null;
  foto_path: string | null;
}

function paraVeiculo(l: LinhaVeiculo): Veiculo {
  return {
    id: l.id,
    tipo: l.tipo,
    nome: l.nome,
    placa: l.placa,
    kmAtual: l.km_atual,
    capacidadeTanque: l.capacidade_tanque == null ? null : Number(l.capacidade_tanque),
    fotoPath: l.foto_path,
  };
}

/**
 * Usuário logado, seus veículos e o veículo atual (o do cookie, se ainda for
 * dele; senão o primeiro). Chame dentro de <Suspense>. `cache` evita repetir
 * as consultas quando o layout e a página pedem a mesma coisa.
 */
export const contextoVeiculo = cache(async () => {
  const usuario = await exigirUsuario();
  const supabase = await createClient();
  const [{ data }, jar] = await Promise.all([
    supabase.from("veiculos").select(COLUNAS_VEICULO).order("created_at"),
    cookies(),
  ]);
  const veiculos = ((data ?? []) as LinhaVeiculo[]).map(paraVeiculo);
  const escolhido = jar.get(COOKIE_VEICULO)?.value;
  const atual = veiculos.find((v) => v.id === escolhido) ?? veiculos[0];
  return { usuario, veiculos, atual, supabase };
});

interface LinhaAbastecimento {
  id: string;
  veiculo_id: string;
  data: string;
  km: number;
  litros: number | string;
  valor_total: number | string | null;
  preco_litro: number | string | null;
  tanque_cheio: boolean;
  posto: string | null;
}

const num = (v: number | string | null) => (v == null ? null : Number(v));

export function paraAbastecimento(l: LinhaAbastecimento): Abastecimento {
  return {
    id: l.id,
    veiculoId: l.veiculo_id,
    data: l.data,
    km: l.km,
    litros: Number(l.litros),
    valorTotal: num(l.valor_total),
    precoLitro: num(l.preco_litro),
    tanqueCheio: l.tanque_cheio,
    posto: l.posto,
  };
}

export const COLUNAS_ABASTECIMENTO =
  "id, veiculo_id, data, km, litros, valor_total, preco_litro, tanque_cheio, posto";

export async function abastecimentosDoVeiculo(
  supabase: Awaited<ReturnType<typeof createClient>>,
  veiculoId: string,
): Promise<Abastecimento[]> {
  const { data } = await supabase
    .from("abastecimentos")
    .select(COLUNAS_ABASTECIMENTO)
    .eq("veiculo_id", veiculoId)
    .order("km", { ascending: false })
    .limit(500);
  return ((data ?? []) as LinhaAbastecimento[]).map(paraAbastecimento);
}
