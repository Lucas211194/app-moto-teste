import { z } from "zod";
import { extrairCidadeUf } from "@/lib/localizacao/extrair";

/** Um ponto achado pela busca: coordenadas (só no servidor) e um nome curto para mostrar. */
export interface Lugar {
  lat: number;
  lon: number;
  rotulo: string;
}

const itemBusca = z.object({
  lat: z.coerce.number().finite().min(-90).max(90),
  lon: z.coerce.number().finite().min(-180).max(180),
  name: z.string().optional(),
  address: z.unknown().optional(),
});

/** Primeiro resultado da busca do Nominatim → lugar. Nada encontrado → null. */
export function extrairLugar(json: unknown): Lugar | null {
  if (!Array.isArray(json) || json.length === 0) return null;
  const r = itemBusca.safeParse(json[0]);
  if (!r.success) return null;
  const cidadeUf = extrairCidadeUf({ address: r.data.address });
  const nome = r.data.name?.trim();
  let rotulo: string;
  if (cidadeUf) {
    rotulo =
      nome && nome !== cidadeUf.cidade
        ? `${nome}, ${cidadeUf.cidade} - ${cidadeUf.uf}`
        : `${cidadeUf.cidade} - ${cidadeUf.uf}`;
  } else {
    rotulo = nome || "Local encontrado";
  }
  return { lat: r.data.lat, lon: r.data.lon, rotulo: rotulo.slice(0, 120) };
}

const respostaOsrm = z.object({
  code: z.literal("Ok"),
  routes: z
    .array(
      z.object({
        legs: z.array(
          z.object({ distance: z.number().nonnegative(), duration: z.number().nonnegative() }),
        ),
      }),
    )
    .min(1),
});

export interface TrechoRota {
  km: number;
  minutos: number;
}

/** Resposta do OSRM → km e minutos de cada trecho, na ordem. Inválida → null. */
export function extrairTrechos(json: unknown, esperado: number): TrechoRota[] | null {
  const r = respostaOsrm.safeParse(json);
  if (!r.success) return null;
  const legs = r.data.routes[0].legs;
  if (legs.length !== esperado) return null;
  return legs.map((l) => ({
    km: Math.round(l.distance / 100) / 10,
    minutos: Math.round(l.duration / 60),
  }));
}
