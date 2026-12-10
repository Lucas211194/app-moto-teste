"use server";

import { errosPorCampo, type ErrosCampos } from "@/lib/auth/validacao";
import { hojeNoBrasil, somarDias } from "@/lib/datas";
import { createClient } from "@/lib/supabase/server";
import { manutencaoSchema } from "./validacao";

export type ResultadoManutencao =
  { ok: true } | { ok: false; erros?: ErrosCampos; mensagem?: string; sessao?: false };

const DUPLICADO = "23505";
const FALHOU = "Não foi possível salvar agora. Tente de novo em instantes.";

/**
 * Grava uma manutenção, os itens do plano feitos nela e (se tiver km) a
 * leitura do hodômetro. Idempotente pelo `id`. Se uma parte falhar, desfaz
 * o que já entrou para não deixar registro pela metade.
 */
export async function registrarManutencao(entrada: unknown): Promise<ResultadoManutencao> {
  const r = manutencaoSchema.safeParse(entrada);
  if (!r.success) return { ok: false, erros: errosPorCampo(r.error) };
  const m = r.data;

  if (m.data > somarDias(hojeNoBrasil(), 1)) {
    return { ok: false, erros: { data: "A data não pode ser no futuro." } };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user)
    return { ok: false, sessao: false, mensagem: "Sua sessão expirou. Entre de novo." };

  // RLS + chaves compostas garantem que veículo e itens são do próprio usuário.
  const ins = await supabase.from("manutencoes").insert({
    id: m.id,
    veiculo_id: m.veiculoId,
    data: m.data,
    km: m.km,
    descricao: m.descricao,
    valor: m.valor,
    oficina: m.oficina,
  });
  if (ins.error) {
    return ins.error.code === DUPLICADO ? { ok: true } : { ok: false, mensagem: FALHOU };
  }

  const desfazer = async () => {
    await supabase.from("manutencoes").delete().eq("id", m.id);
    return { ok: false as const, mensagem: FALHOU };
  };

  const itens = [...new Set(m.itens)];
  if (itens.length > 0) {
    const lig = await supabase
      .from("manutencao_itens")
      .insert(itens.map((item) => ({ manutencao_id: m.id, item_plano_id: item })));
    if (lig.error) return desfazer();
  }

  if (m.km != null) {
    const leitura = await supabase.from("leituras_hodometro").insert({
      veiculo_id: m.veiculoId,
      data: m.data,
      km: m.km,
      origem: "manutencao",
      ref_id: m.id,
    });
    if (leitura.error && leitura.error.code !== DUPLICADO) return desfazer();
  }

  return { ok: true };
}
