import { z } from "zod";

const DATA_ISO = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/**
 * Abastecimento como chega do formulário (ou da fila offline).
 * `id` é gerado no aparelho: reenviar o mesmo registro não duplica.
 * Limites espelham o banco: litros numeric(6,2), valor numeric(8,2), posto ≤ 80.
 */
export const abastecimentoSchema = z
  .strictObject({
    id: z.uuid(),
    veiculoId: z.uuid(),
    data: z.string().regex(DATA_ISO, "Data inválida."),
    km: z
      .number({ error: "Informe o km do painel." })
      .int("Use só números inteiros.")
      .min(0, "Km inválido.")
      .max(2_000_000, "Km alto demais. Confira o número."),
    litros: z
      .number({ error: "Informe os litros (ou o valor e o preço por litro)." })
      .gt(0, "Litros precisam ser maiores que zero.")
      .max(9999.99, "Litros demais. Confira o número."),
    valorTotal: z
      .number()
      .min(0, "Valor inválido.")
      .max(999_999.99, "Valor alto demais.")
      .nullable(),
    tanqueCheio: z.boolean(),
    posto: z
      .string()
      .trim()
      .max(80, "Use no máximo 80 caracteres.")
      .transform((v) => (v === "" ? null : v))
      .nullable(),
  })
  .refine((d) => d.data >= "1990-01-01", { path: ["data"], message: "Data inválida." });

export type EntradaAbastecimento = z.input<typeof abastecimentoSchema>;
