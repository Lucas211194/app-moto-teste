import "server-only";
import { extrairLugar, type Lugar } from "@/lib/viagem/extrair";
import { extrairCidadeUf, type CidadeUf } from "./extrair";

const URL_REVERSA = "https://nominatim.openstreetmap.org/reverse";
const URL_BUSCA = "https://nominatim.openstreetmap.org/search";

// Política do Nominatim: no máximo 1 requisição por segundo para o app inteiro.
// As consultas entram numa fila; cada uma sai pelo menos 1 s depois da anterior.
let fila: Promise<unknown> = Promise.resolve();
let ultimaSaida = 0;

function aguardarVez(): Promise<void> {
  const vez = fila.then(async () => {
    const espera = ultimaSaida + 1000 - Date.now();
    if (espera > 0) await new Promise((r) => setTimeout(r, espera));
    ultimaSaida = Date.now();
  });
  fila = vez.catch(() => undefined);
  return vez;
}

function userAgent() {
  return (
    process.env.NOMINATIM_USER_AGENT?.trim() ||
    "Rodagem (https://github.com/Lucas211194/app-moto-teste)"
  );
}

/**
 * Coordenadas → cidade e UF. As coordenadas são arredondadas para 2 casas
 * (~1 km) antes de sair do servidor, bastam para achar a cidade e expõem
 * menos ao serviço externo. Nada aqui grava ou registra as coordenadas.
 */
export async function cidadeDasCoordenadas(lat: number, lon: number): Promise<CidadeUf | null> {
  await aguardarVez();

  const url = new URL(URL_REVERSA);
  url.search = new URLSearchParams({
    format: "jsonv2",
    lat: lat.toFixed(2),
    lon: lon.toFixed(2),
    zoom: "10",
    addressdetails: "1",
    "accept-language": "pt-BR",
  }).toString();

  const resposta = await fetch(url, {
    headers: { "User-Agent": userAgent(), Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!resposta.ok) throw new Error(`nominatim ${resposta.status}`);

  return extrairCidadeUf(await resposta.json());
}

/**
 * Texto digitado (cidade, endereço, posto) → lugar no Brasil. Usado só pelo
 * planejador de viagem; o texto não é gravado nem registrado em log.
 */
export async function buscarLugar(texto: string): Promise<Lugar | null> {
  await aguardarVez();

  const url = new URL(URL_BUSCA);
  url.search = new URLSearchParams({
    format: "jsonv2",
    q: texto,
    countrycodes: "br",
    limit: "1",
    addressdetails: "1",
    "accept-language": "pt-BR",
  }).toString();

  const resposta = await fetch(url, {
    headers: { "User-Agent": userAgent(), Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!resposta.ok) throw new Error(`nominatim ${resposta.status}`);

  return extrairLugar(await resposta.json());
}
