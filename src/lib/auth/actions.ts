"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { origemDoSite } from "./origem";
import { ROTA_INICIAL, ROTA_LOGIN, ROTA_NOVA_SENHA, destinoSeguro } from "./rotas";
import {
  VERSAO_TERMOS,
  aceiteSchema,
  cadastroSchema,
  dadosDoForm,
  errosPorCampo,
  esqueciSchema,
  loginSchema,
  novaSenhaSchema,
  type ErrosCampos,
} from "./validacao";

export interface EstadoForm {
  erros?: ErrosCampos;
  /** Mensagem geral (erro ou sucesso) mostrada acima do botão. */
  mensagem?: string;
  ok?: boolean;
  /** Devolve o e-mail digitado para não apagar o campo depois de um erro. */
  email?: string;
}

const ERRO_GENERICO = "Não foi possível concluir agora. Tente de novo em instantes.";

/** Erros do Supabase que dizem respeito ao limite de tentativas. */
function limiteAtingido(erro: { status?: number; code?: string } | null) {
  return (
    erro?.status === 429 ||
    erro?.code === "over_request_rate_limit" ||
    erro?.code === "over_email_send_rate_limit"
  );
}

// ─────────────────────────── Login ───────────────────────────
export async function entrar(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const { next, ...dados } = dadosDoForm(formData, ["email", "senha", "next"]);
  const r = loginSchema.safeParse(dados);
  if (!r.success) return { erros: errosPorCampo(r.error), email: dados.email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: r.data.email,
    password: r.data.senha,
  });

  if (error) {
    if (limiteAtingido(error)) {
      return {
        mensagem: "Muitas tentativas. Espere alguns minutos e tente de novo.",
        email: r.data.email,
      };
    }
    // Mesma mensagem para e-mail inexistente, senha errada ou e-mail não
    // confirmado: assim a tela não revela quem tem conta.
    return {
      mensagem:
        "E-mail ou senha incorretos. Se acabou de criar a conta, confirme o e-mail antes de entrar.",
      email: r.data.email,
    };
  }

  redirect(destinoSeguro(next));
}

// ─────────────────────────── Cadastro ───────────────────────────
export async function cadastrar(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const dados = dadosDoForm(formData, ["email", "senha", "confirmacao", "termos"]);
  const r = cadastroSchema.safeParse(dados);
  if (!r.success) return { erros: errosPorCampo(r.error), email: dados.email };

  const supabase = await createClient();
  const origem = await origemDoSite();
  const { error } = await supabase.auth.signUp({
    email: r.data.email,
    password: r.data.senha,
    options: {
      emailRedirectTo: `${origem}/auth/callback?next=${encodeURIComponent(ROTA_INICIAL)}`,
      // O aceite vai para o perfil quando a pessoa confirmar o e-mail e entrar.
      data: { termos_aceitos_em: new Date().toISOString(), termos_versao: VERSAO_TERMOS },
    },
  });

  if (error) {
    if (limiteAtingido(error)) {
      return {
        mensagem: "Muitos cadastros seguidos. Espere alguns minutos e tente de novo.",
        email: r.data.email,
      };
    }
    if (error.code === "weak_password") {
      return {
        erros: { senha: "Essa senha é fraca ou já apareceu em vazamentos. Escolha outra." },
        email: r.data.email,
      };
    }
    return { mensagem: ERRO_GENERICO, email: r.data.email };
  }

  // Com a confirmação de e-mail ligada, o Supabase responde igual para e-mail
  // novo ou já cadastrado, então a mensagem também é a mesma.
  return {
    ok: true,
    mensagem: `Quase lá! Enviamos um link de confirmação para ${r.data.email}. Abra o e-mail e toque no link para ativar a conta.`,
  };
}

// ─────────────────────────── Esqueci a senha ───────────────────────────
export async function pedirNovaSenha(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const dados = dadosDoForm(formData, ["email"]);
  const r = esqueciSchema.safeParse(dados);
  if (!r.success) return { erros: errosPorCampo(r.error), email: dados.email };

  const supabase = await createClient();
  const origem = await origemDoSite();
  const { error } = await supabase.auth.resetPasswordForEmail(r.data.email, {
    redirectTo: `${origem}/auth/callback?next=${encodeURIComponent(ROTA_NOVA_SENHA)}`,
  });

  if (limiteAtingido(error)) {
    return {
      mensagem: "Muitos pedidos seguidos. Espere alguns minutos e tente de novo.",
      email: r.data.email,
    };
  }

  // Resposta igual exista ou não a conta.
  return {
    ok: true,
    mensagem:
      "Se houver uma conta com esse e-mail, enviamos um link para criar uma nova senha. Confira também o spam.",
  };
}

// ─────────────────────────── Nova senha ───────────────────────────
export async function definirNovaSenha(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const r = novaSenhaSchema.safeParse(dadosDoForm(formData, ["senha", "confirmacao"]));
  if (!r.success) return { erros: errosPorCampo(r.error) };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return { mensagem: "O link expirou. Peça um novo em “Esqueci minha senha”." };
  }

  const { error } = await supabase.auth.updateUser({ password: r.data.senha });
  if (error) {
    if (error.code === "same_password")
      return { erros: { senha: "Use uma senha diferente da anterior." } };
    if (error.code === "weak_password") {
      return {
        erros: { senha: "Essa senha é fraca ou já apareceu em vazamentos. Escolha outra." },
      };
    }
    return { mensagem: ERRO_GENERICO };
  }

  redirect(`${ROTA_INICIAL}?senha=alterada`);
}

// ─────────────────────────── Aceite dos termos (primeiro acesso com Google) ───────────────────────────
export async function aceitarTermos(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const { next, ...dados } = dadosDoForm(formData, ["termos", "next"]);
  const r = aceiteSchema.safeParse(dados);
  if (!r.success) return { erros: errosPorCampo(r.error) };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(ROTA_LOGIN);

  const { error } = await supabase
    .from("profiles")
    .update({ termos_aceitos_em: new Date().toISOString(), termos_versao: VERSAO_TERMOS })
    .eq("user_id", data.user.id);
  if (error) return { mensagem: ERRO_GENERICO };

  redirect(destinoSeguro(next));
}

// ─────────────────────────── Recusar os termos ───────────────────────────
export async function recusarTermos() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`${ROTA_LOGIN}?aviso=termos`);
}

// ─────────────────────────── Sair ───────────────────────────
export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`${ROTA_LOGIN}?aviso=saiu`);
}
