import { z } from "zod";

/** Versão dos Termos de Uso e da Política de Privacidade aceita no cadastro. */
export const VERSAO_TERMOS = "2026-12-10";

const email = z
  .string({ error: "Informe o e-mail." })
  .trim()
  .toLowerCase()
  .min(1, "Informe o e-mail.")
  .max(254, "E-mail muito longo.")
  .pipe(z.email({ error: "E-mail inválido." }));

/** Mínimo de 8, com letras e números. 72 é o limite do bcrypt usado pelo Supabase. */
export const senhaNova = z
  .string({ error: "Informe a senha." })
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(72, "A senha pode ter no máximo 72 caracteres.")
  .regex(/\p{L}/u, "A senha precisa ter pelo menos uma letra.")
  .regex(/\d/, "A senha precisa ter pelo menos um número.");

export const loginSchema = z.strictObject({
  email,
  senha: z.string({ error: "Informe a senha." }).min(1, "Informe a senha.").max(72),
});

export const cadastroSchema = z
  .strictObject({
    email,
    senha: senhaNova,
    confirmacao: z.string().max(72),
    termos: z.literal("on", { error: "Para criar a conta, aceite os termos e a política." }),
  })
  .refine((d) => d.senha === d.confirmacao, {
    path: ["confirmacao"],
    message: "As senhas não são iguais.",
  });

export const esqueciSchema = z.strictObject({ email });

export const novaSenhaSchema = z
  .strictObject({ senha: senhaNova, confirmacao: z.string().max(72) })
  .refine((d) => d.senha === d.confirmacao, {
    path: ["confirmacao"],
    message: "As senhas não são iguais.",
  });

export const aceiteSchema = z.strictObject({
  termos: z.literal("on", { error: "Para continuar, aceite os termos e a política." }),
});

export type ErrosCampos = Partial<Record<string, string>>;

/** Primeiro erro de cada campo, no formato que as telas exibem. */
export function errosPorCampo(erro: z.ZodError): ErrosCampos {
  const saida: ErrosCampos = {};
  for (const issue of erro.issues) {
    const campo = String(issue.path[0] ?? "form");
    saida[campo] ??= issue.message;
  }
  return saida;
}

/**
 * Lê do FormData só os campos esperados (lista branca). Campos internos do
 * Next e qualquer campo extra enviado por um atacante ficam de fora; o schema
 * estrito barra o que sobrar.
 */
export function dadosDoForm<const C extends string>(
  formData: FormData,
  campos: readonly C[],
): Partial<Record<C, string>> {
  const saida: Partial<Record<C, string>> = {};
  for (const campo of campos) {
    const valor = formData.get(campo);
    if (typeof valor === "string") saida[campo] = valor;
  }
  return saida;
}
