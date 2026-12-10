import { z } from "zod";
import { SIGLAS_UF } from "@/lib/localizacao/ufs";

/** Letras (com acento), espaço, hífen, apóstrofo e ponto: "Santa Bárbara d'Oeste", "Mogi-Guaçu". */
const NOME_CIDADE = /^[\p{L}][\p{L} .'’-]*[\p{L}.]$/u;

export const perfilSchema = z
  .strictObject({
    nome: z
      .string({ error: "Informe seu nome." })
      .trim()
      .min(1, "Informe seu nome.")
      .max(80, "Use no máximo 80 caracteres."),
    cidade: z
      .string()
      .trim()
      .max(80, "Use no máximo 80 caracteres.")
      .refine((v) => v === "" || (v.length >= 2 && NOME_CIDADE.test(v)), "Nome de cidade inválido.")
      .default(""),
    uf: z.union([z.enum(SIGLAS_UF), z.literal("")], { error: "Escolha o estado." }).default(""),
  })
  .refine((d) => d.cidade === "" || d.uf !== "", { path: ["uf"], message: "Escolha o estado." })
  .refine((d) => d.uf === "" || d.cidade !== "", { path: ["cidade"], message: "Informe a cidade." })
  .transform((d) => ({
    nome: d.nome,
    cidade: d.cidade === "" ? null : d.cidade,
    uf: d.uf === "" ? null : d.uf,
  }));

/** Placa antiga (ABC1234) ou Mercosul (ABC1D23). Guarda sem hífen e em maiúsculas. */
export const placaSchema = z
  .string()
  .transform((v) => v.toUpperCase().replace(/[\s-]/g, ""))
  .refine(
    (v) => v === "" || /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(v),
    "Placa inválida. Ex.: ABC1D23 ou ABC1234.",
  )
  .transform((v) => (v === "" ? null : v));

/** Litros, opcional. Aceita vírgula: "13,5". Espelha o check do banco (0 < x ≤ 500). */
export const capacidadeTanqueSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(",", "."))
  .refine((v) => v === "" || /^\d{1,3}(\.\d{1,2})?$/.test(v), "Use só números, ex.: 13,5.")
  .transform((v) => (v === "" ? null : Number(v)))
  .refine((n) => n === null || (n > 0 && n <= 500), "Confira a capacidade (entre 1 e 500 litros).");

export const veiculoSchema = z.strictObject({
  tipo: z.enum(["moto", "carro", "outro"], { error: "Escolha o tipo do veículo." }),
  nome: z
    .string({ error: "Dê um nome ao veículo." })
    .trim()
    .min(1, "Dê um nome ao veículo.")
    .max(80, "Use no máximo 80 caracteres."),
  placa: placaSchema.default(""),
  km: z
    .string({ error: "Informe o km atual." })
    .transform((v) => v.replace(/[.\s]/g, ""))
    .refine((v) => /^\d{1,7}$/.test(v), "Informe o km só com números.")
    .transform(Number)
    .refine((n) => n <= 2_000_000, "Km alto demais. Confira o número."),
  capacidadeTanque: capacidadeTanqueSchema.default(null),
});
