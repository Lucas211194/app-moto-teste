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

export const loginSchema = z.object({
  email,
  senha: z.string({ error: "Informe a senha." }).min(1, "Informe a senha.").max(72),
});

export const cadastroSchema = z
  .object({
    email,
    senha: senhaNova,
    confirmacao: z.string(),
    termos: z.literal("on", { error: "Para criar a conta, aceite os termos e a política." }),
  })
  .refine((d) => d.senha === d.confirmacao, {
    path: ["confirmacao"],
    message: "As senhas não são iguais.",
  });

export const esqueciSchema = z.object({ email });

export const novaSenhaSchema = z
  .object({ senha: senhaNova, confirmacao: z.string() })
  .refine((d) => d.senha === d.confirmacao, {
    path: ["confirmacao"],
    message: "As senhas não são iguais.",
  });

export const aceiteSchema = z.object({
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

/** Converte o FormData em objeto simples (só valores de texto). */
export function dadosDoForm(formData: FormData): Record<string, string> {
  const saida: Record<string, string> = {};
  for (const [chave, valor] of formData.entries()) {
    if (typeof valor === "string") saida[chave] = valor;
  }
  return saida;
}
