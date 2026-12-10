/**
 * Planejador de viagem: quanto combustível, quantos tanques, quanto custa e
 * onde abastecer, para uma rota de A até B com até 4 paradas (ida ou ida e volta).
 *
 * Regra de abastecimento (simples e segura): nunca rodar abaixo da reserva.
 * Em cada parada, se o que sobra no tanque não leva até a próxima parada com
 * reserva, abastece ali (enche o tanque). Se um trecho sozinho for mais longo
 * que um tanque, marca abastecimentos no meio do caminho.
 */

export interface Trecho {
  de: string;
  para: string;
  km: number;
}

export interface EntradaViagem {
  trechos: Trecho[];
  /** Consumo médio, km/l. */
  consumoKml: number;
  /** Capacidade do tanque, litros. */
  capacidadeL: number;
  /** Preço por litro (opcional, para estimar o custo). */
  precoLitro?: number | null;
  /** Fração do tanque que fica de reserva (0,15 = 15 %). */
  reserva?: number;
  /** Litros no tanque na saída (padrão: tanque cheio). */
  litrosSaida?: number;
}

export interface PontoAbastecer {
  /** Km desde a saída. */
  km: number;
  /** "Em Campinas" ou "Entre Campinas e Ribeirão Preto". */
  onde: string;
  /** Km dentro do trecho (só quando é no meio do caminho). */
  kmNoTrecho: number | null;
  /** Litros que entram, aproximado. */
  litros: number;
}

export interface PlanoViagem {
  kmTotal: number;
  litros: number;
  /** Tanques cheios equivalentes (ex.: 2,3). */
  tanques: number;
  custo: number | null;
  /** Km que um tanque cheio roda até a reserva. */
  kmPorTanque: number;
  abastecer: PontoAbastecer[];
  /** Litros que sobram ao chegar. */
  litrosChegada: number;
}

const arred1 = (v: number) => Math.round(v * 10) / 10;

export function planejarViagem(e: EntradaViagem): PlanoViagem | null {
  const reserva = e.reserva ?? 0.15;
  const { consumoKml: kml, capacidadeL: cap } = e;
  if (!(kml > 0) || !(cap > 0) || !(reserva >= 0 && reserva < 1)) return null;
  if (e.trechos.length === 0 || e.trechos.some((t) => !(t.km >= 0) || !Number.isFinite(t.km)))
    return null;

  const minimo = cap * reserva;
  let tanque = Math.min(cap, Math.max(0, e.litrosSaida ?? cap));
  let percorrido = 0;
  const abastecer: PontoAbastecer[] = [];

  const encher = (onde: string, kmNoTrecho: number | null) => {
    const litros = cap - tanque;
    if (litros <= 0.05) return;
    abastecer.push({ km: Math.floor(percorrido), onde, kmNoTrecho, litros: arred1(litros) });
    tanque = cap;
  };

  e.trechos.forEach((t, i) => {
    const precisa = t.km / kml;
    // Na saída ou numa parada: abastece se não chega com reserva ao fim do trecho.
    if (tanque - precisa < minimo && tanque < cap) {
      encher(i === 0 ? `Antes de sair de ${t.de}` : `Em ${t.de}`, null);
    }
    // Trecho maior que o que sobra: abastece no meio do caminho, quantas vezes precisar.
    let restante = t.km;
    let noTrecho = 0;
    while (tanque - restante / kml < minimo) {
      const kmAteReserva = Math.max(0, (tanque - minimo) * kml);
      noTrecho += kmAteReserva;
      percorrido += kmAteReserva;
      restante -= kmAteReserva;
      tanque = minimo;
      encher(`Entre ${t.de} e ${t.para}`, Math.floor(noTrecho));
      if (kmAteReserva === 0 && tanque < cap) break; // segurança contra laço
    }
    tanque -= restante / kml;
    percorrido += restante;
  });

  const kmTotal = e.trechos.reduce((s, t) => s + t.km, 0);
  const litros = kmTotal / kml;
  return {
    kmTotal: Math.round(kmTotal),
    litros: arred1(litros),
    tanques: Math.round((litros / cap) * 10) / 10,
    custo: e.precoLitro && e.precoLitro > 0 ? Math.round(litros * e.precoLitro * 100) / 100 : null,
    kmPorTanque: Math.floor(cap * (1 - reserva) * kml),
    abastecer,
    litrosChegada: arred1(Math.max(0, tanque)),
  };
}

/** Locais na ordem → trechos. Ida e volta repete o caminho ao contrário. */
export function montarTrechos(locais: string[], kms: number[], idaEVolta: boolean): Trecho[] {
  const ida = kms.map((km, i) => ({ de: locais[i], para: locais[i + 1], km }));
  if (!idaEVolta) return ida;
  const volta = [...ida].reverse().map((t) => ({ de: t.para, para: t.de, km: t.km }));
  return [...ida, ...volta];
}
