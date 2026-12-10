import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROTA_ACEITE, ROTA_BOAS_VINDAS, ROTA_LOGIN } from "./rotas";
import { VERSAO_TERMOS } from "./validacao";

export interface UsuarioAtual {
  id: string;
  email: string | null;
  nome: string | null;
}

/**
 * Confere no servidor quem está logado (camada de acesso a dados).
 * Sem sessão → login. Sem aceite dos termos (ex.: primeiro acesso com Google) → tela de aceite.
 * Sem nenhum veículo → boas-vindas (primeiro acesso).
 * Chame dentro de um <Suspense>, porque lê cookies da requisição.
 */
export async function exigirUsuario(): Promise<UsuarioAtual> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect(ROTA_LOGIN);

  const { data: perfil } = await supabase
    .from("profiles")
    .select("nome, termos_aceitos_em")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!perfil?.termos_aceitos_em) redirect(ROTA_ACEITE);

  const { count } = await supabase.from("veiculos").select("id", { count: "exact", head: true });
  if (!count) redirect(ROTA_BOAS_VINDAS);

  return { id: data.user.id, email: data.user.email ?? null, nome: perfil.nome ?? null };
}

/**
 * No cadastro por e-mail o aceite é guardado nos metadados do usuário, porque
 * a pessoa ainda não está logada para gravar no perfil. Quando ela confirma o
 * e-mail e entra, copiamos o aceite (data e versão) para a tabela profiles.
 */
export async function registrarAceitePendente() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const meta = data.user?.user_metadata ?? {};
  const aceitoEm = typeof meta.termos_aceitos_em === "string" ? meta.termos_aceitos_em : null;
  if (!data.user || !aceitoEm) return;

  const versao =
    typeof meta.termos_versao === "string" ? meta.termos_versao.slice(0, 20) : VERSAO_TERMOS;
  await supabase
    .from("profiles")
    .update({ termos_aceitos_em: aceitoEm, termos_versao: versao })
    .eq("user_id", data.user.id)
    .is("termos_aceitos_em", null);
}
