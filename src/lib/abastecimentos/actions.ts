"use server";

import { errosPorCampo, type ErrosCampos } from "@/lib/auth/validacao";
import { hojeNoBrasil, somarDias } from "@/lib/datas";
import { createClient } from "@/lib/supabase/server";
import { abastecimentoSchema } from "./validacao";

export type ResultadoAbastecimento =
  { ok: true } | { ok: false; erros?: ErrosCampos; mensagem?: string; sessao?: false };

const DUPLICADO = "23505";

/**
 * Grava um abastecimento e a leitura do hodômetro dele.
 * Idempotente pelo `id`: se o aparelho reenviar (fila offline), não duplica.
 */
export async function registrarAbastecimento(entrada: unknown): Promise<ResultadoAbastecimento> {
  const r = abastecimentoSchema.safeParse(entrada);
  if (!r.success) return { ok: false, erros: errosPorCampo(r.error) };
  const a = r.data;

  // Um dia de folga para fusos e relógios adiantados.
  if (a.data > somarDias(hojeNoBrasil(), 1)) {
    return { ok: false, erros: { data: "A data não pode ser no futuro." } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user)
    return { ok: false, sessao: false, mensagem: "Sua sessão expirou. Entre de novo." };

  // O banco garante que o veículo é do próprio usuário (RLS + chave composta).
  const ins = await supabase.from("abastecimentos").insert({
    id: a.id,
    veiculo_id: a.veiculoId,
    data: a.data,
    km: a.km,
    litros: a.litros,
    valor_total: a.valorTotal,
    tanque_cheio: a.tanqueCheio,
    posto: a.posto,
  });
  if (ins.error && ins.error.code !== DUPLICADO) {
    return { ok: false, mensagem: "Não foi possível salvar agora. Tente de novo em instantes." };
  }

  const leitura = await supabase.from("leituras_hodometro").insert({
    veiculo_id: a.veiculoId,
    data: a.data,
    km: a.km,
    origem: "abastecimento",
    ref_id: a.id,
  });
  if (leitura.error && leitura.error.code !== DUPLICADO) {
    if (!ins.error) await supabase.from("abastecimentos").delete().eq("id", a.id);
    return { ok: false, mensagem: "Não foi possível salvar agora. Tente de novo em instantes." };
  }

  return { ok: true };
}
