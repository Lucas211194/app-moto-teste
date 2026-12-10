import "server-only";
import { buscarLugar } from "@/lib/localizacao/nominatim";
import { extrairTrechos, type TrechoRota } from "./extrair";

/**
 * Servidor de rotas OSRM público (dados do OpenStreetMap, sem chave).
 * Só recebe as coordenadas dos lugares digitados; nada é gravado.
 */
const OSRM = "https://router.project-osrm.org/route/v1/driving/";

export class LugarNaoEncontrado extends Error {
  constructor(public indice: number) {
    super("lugar não encontrado");
  }
}

export interface Rota {
  rotulos: string[];
  trechos: TrechoRota[];
}

/** Nomes digitados → lugares (Nominatim, na fila de 1/s) → distância de cada trecho (OSRM). */
export async function calcularRota(locais: string[]): Promise<Rota | null> {
  const lugares = [];
  for (const [i, texto] of locais.entries()) {
    const lugar = await buscarLugar(texto);
    if (!lugar) throw new LugarNaoEncontrado(i);
    lugares.push(lugar);
  }

  const caminho = lugares.map((l) => `${l.lon.toFixed(5)},${l.lat.toFixed(5)}`).join(";");
  const url = `${OSRM}${caminho}?overview=false&alternatives=false&steps=false`;
  const resposta = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!resposta.ok) return null;

  const trechos = extrairTrechos(await resposta.json(), lugares.length - 1);
  return trechos ? { rotulos: lugares.map((l) => l.rotulo), trechos } : null;
}
