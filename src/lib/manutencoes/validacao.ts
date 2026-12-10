import { z } from "zod";

const DATA_ISO = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/**
 * Manutenção como chega do formulário. Limites espelham o banco:
 * descricao ≤ 500, oficina ≤ 80, valor numeric(8,2), km ≥ 0.
 * Precisa de pelo menos um item do plano OU uma descrição.
 */
export const manutencaoSchema = z
  .strictObject({
    id: z.uuid(),
    veiculoId: z.uuid(),
    data: z.string().regex(DATA_ISO, "Data inválida."),
    km: z
      .number()
      .int("Use só números inteiros.")
      .min(0, "Km inválido.")
      .max(2_000_000, "Km alto demais. Confira o número.")
      .nullable(),
    itens: z.array(z.uuid()).max(40, "Itens demais.").default([]),
    descricao: z
      .string()
      .trim()
      .max(500, "Use no máximo 500 caracteres.")
      .transform((v) => (v === "" ? null : v))
      .nullable(),
    valor: z.number().min(0, "Valor inválido.").max(999_999.99, "Valor alto demais.").nullable(),
    oficina: z
      .string()
      .trim()
      .max(80, "Use no máximo 80 caracteres.")
      .transform((v) => (v === "" ? null : v))
      .nullable(),
  })
  .refine((d) => d.data >= "1990-01-01", { path: ["data"], message: "Data inválida." })
  .refine((d) => d.itens.length > 0 || d.descricao, {
    path: ["itens"],
    message: "Marque pelo menos um serviço ou descreva o que foi feito.",
  });

export type EntradaManutencao = z.input<typeof manutencaoSchema>;
