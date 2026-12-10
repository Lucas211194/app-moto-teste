"use server";

import { redirect } from "next/navigation";
import { dadosDoForm, errosPorCampo, type ErrosCampos } from "@/lib/auth/validacao";
import { ROTA_LOGIN } from "@/lib/auth/rotas";
import { hojeNoBrasil } from "@/lib/datas";
import { planoPadrao } from "@/lib/plano-padrao";
import { createClient } from "@/lib/supabase/server";
import { perfilSchema, veiculoSchema } from "./validacao";

export interface EstadoEtapa {
  ok?: boolean;
  erros?: ErrosCampos;
  mensagem?: string;
}

const ERRO_GENERICO = "Não foi possível salvar agora. Tente de novo em instantes.";

async function usuarioLogado() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(ROTA_LOGIN);
  return { supabase, userId: data.user.id };
}

/** Etapa 1: nome e cidade/UF. Recebe só texto: coordenadas nunca chegam aqui. */
export async function salvarPerfil(_: EstadoEtapa, formData: FormData): Promise<EstadoEtapa> {
  const r = perfilSchema.safeParse(dadosDoForm(formData, ["nome", "cidade", "uf"]));
  if (!r.success) return { erros: errosPorCampo(r.error) };

  const { supabase, userId } = await usuarioLogado();
  const { error } = await supabase
    .from("profiles")
    .update({ nome: r.data.nome, cidade: r.data.cidade, uf: r.data.uf })
    .eq("user_id", userId);
  if (error) return { mensagem: ERRO_GENERICO };

  return { ok: true };
}

/** Etapa 2: cria o veículo, a primeira leitura do hodômetro e o plano padrão. */
export async function criarPrimeiroVeiculo(
  _: EstadoEtapa,
  formData: FormData,
): Promise<EstadoEtapa> {
  const r = veiculoSchema.safeParse(
    dadosDoForm(formData, ["tipo", "nome", "placa", "km", "capacidadeTanque"]),
  );
  if (!r.success) return { erros: errosPorCampo(r.error) };

  const { supabase } = await usuarioLogado();
  const { tipo, nome, placa, km, capacidadeTanque } = r.data;

  const { data: veiculo, error } = await supabase
    .from("veiculos")
    .insert({ tipo, nome, placa, capacidade_tanque: capacidadeTanque })
    .select("id")
    .single();
  if (error || !veiculo) return { mensagem: ERRO_GENERICO };

  const leitura = await supabase
    .from("leituras_hodometro")
    .insert({ veiculo_id: veiculo.id, data: hojeNoBrasil(), km, origem: "manual" });

  const plano = await supabase.from("itens_plano").insert(
    planoPadrao(tipo).map((item, ordem) => ({
      veiculo_id: veiculo.id,
      nome: item.nome,
      intervalo_km: item.intervaloKm,
      intervalo_meses: item.intervaloMeses,
      marco_fixo: item.marcoFixo,
      ordem,
    })),
  );

  if (leitura.error || plano.error) {
    // Desfaz para não deixar um veículo pela metade (a exclusão apaga os filhos em cascata).
    await supabase.from("veiculos").delete().eq("id", veiculo.id);
    return { mensagem: ERRO_GENERICO };
  }

  redirect("/?bem-vindo=1");
}
