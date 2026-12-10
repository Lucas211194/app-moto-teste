/**
 * Tipos do domínio usados pela interface e pelas regras de cálculo.
 * Datas sem hora são strings ISO "AAAA-MM-DD" (evita erros de fuso horário).
 */

/** Data no formato "AAAA-MM-DD". */
export type DataISO = string;

export interface Perfil {
  userId: string;
  nome: string | null;
  cidade: string | null;
  uf: string | null;
}

export type TipoVeiculo = "moto" | "carro" | "outro";

export interface Veiculo {
  id: string;
  tipo: TipoVeiculo;
  nome: string;
  placa: string | null;
  kmAtual: number | null;
  /** Litros. Opcional; usado para estimar a autonomia. */
  capacidadeTanque: number | null;
  fotoPath: string | null;
}

export type OrigemLeitura = "manual" | "abastecimento" | "manutencao";

export interface LeituraHodometro {
  id: string;
  veiculoId: string;
  data: DataISO;
  km: number;
  origem: OrigemLeitura;
  refId: string | null;
}

export interface Abastecimento {
  id: string;
  veiculoId: string;
  data: DataISO;
  km: number;
  litros: number;
  valorTotal: number | null;
  /** Calculado pelo banco: valorTotal / litros. */
  precoLitro: number | null;
  tanqueCheio: boolean;
  posto: string | null;
}

export interface ItemPlano {
  id: string;
  veiculoId: string;
  nome: string;
  intervaloKm: number | null;
  intervaloMeses: number | null;
  /** Vence em múltiplos fixos de km (ex.: revisões a cada 5.000). */
  marcoFixo: boolean;
  /** Última vez feito antes de usar o app. */
  ultimaData: DataISO | null;
  ultimoKm: number | null;
  ordem: number;
}

export interface Manutencao {
  id: string;
  veiculoId: string;
  data: DataISO;
  km: number | null;
  descricao: string | null;
  valor: number | null;
  oficina: string | null;
  /** Ids dos itens do plano feitos nesta manutenção. */
  itens: string[];
}
