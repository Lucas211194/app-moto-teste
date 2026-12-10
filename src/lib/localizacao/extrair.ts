import { z } from "zod";
import { SIGLAS_UF, type SiglaUF } from "./ufs";

export interface CidadeUf {
  cidade: string;
  uf: SiglaUF;
}

const respostaNominatim = z.object({
  address: z
    .object({
      city: z.string().optional(),
      town: z.string().optional(),
      village: z.string().optional(),
      municipality: z.string().optional(),
      country_code: z.string().optional(),
      "ISO3166-2-lvl4": z.string().optional(),
    })
    .optional(),
});

/**
 * Lê só cidade e UF da resposta do Nominatim e descarta o resto (rua, bairro,
 * CEP, coordenadas). Fora do Brasil ou sem cidade → null.
 */
export function extrairCidadeUf(json: unknown): CidadeUf | null {
  const r = respostaNominatim.safeParse(json);
  const a = r.success ? r.data.address : undefined;
  if (!a || a.country_code?.toLowerCase() !== "br") return null;

  const uf = a["ISO3166-2-lvl4"]?.match(/^BR-([A-Z]{2})$/)?.[1];
  const cidade = (a.city ?? a.town ?? a.municipality ?? a.village)?.trim();
  if (!uf || !cidade || cidade.length > 80) return null;
  if (!(SIGLAS_UF as readonly string[]).includes(uf)) return null;

  return { cidade, uf: uf as SiglaUF };
}
