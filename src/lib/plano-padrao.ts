import type { ItemPlano, TipoVeiculo } from "@/types/dominio";

export type ModeloItem = Pick<ItemPlano, "nome" | "intervaloKm" | "intervaloMeses" | "marcoFixo">;

/**
 * Plano padrão da Royal Enfield Classic 350 (plataforma J), com base na
 * tabela oficial de manutenção periódica da fabricante. O usuário pode
 * ajustar qualquer intervalo depois.
 */
export const PLANO_CLASSIC_350: ModeloItem[] = [
  {
    nome: "Revisão periódica (concessionária)",
    intervaloKm: 5000,
    intervaloMeses: 6,
    marcoFixo: true,
  },
  {
    nome: "Troca de óleo do motor e filtro de óleo",
    intervaloKm: 10000,
    intervaloMeses: 12,
    marcoFixo: false,
  },
  { nome: "Conferir nível do óleo", intervaloKm: 1000, intervaloMeses: null, marcoFixo: false },
  {
    nome: "Corrente: limpar e lubrificar",
    intervaloKm: 1000,
    intervaloMeses: null,
    marcoFixo: false,
  },
  { nome: "Corrente: ajustar folga", intervaloKm: 5000, intervaloMeses: null, marcoFixo: false },
  {
    nome: "Pastilhas de freio (verificar)",
    intervaloKm: 5000,
    intervaloMeses: 6,
    marcoFixo: false,
  },
  { nome: "Filtro de ar (trocar)", intervaloKm: 10000, intervaloMeses: 12, marcoFixo: false },
  { nome: "Folga de válvulas", intervaloKm: 10000, intervaloMeses: 12, marcoFixo: false },
  { nome: "Vela de ignição", intervaloKm: 20000, intervaloMeses: 24, marcoFixo: false },
  { nome: "Fluido de freio", intervaloKm: 20000, intervaloMeses: 24, marcoFixo: false },
  { nome: "Óleo da suspensão dianteira", intervaloKm: 20000, intervaloMeses: 24, marcoFixo: false },
  { nome: "Filtro de combustível", intervaloKm: 30000, intervaloMeses: 36, marcoFixo: false },
];

/**
 * Plano básico para qualquer moto. São intervalos comuns e conservadores, não
 * os do fabricante: o app avisa que o manual do veículo manda, e cada item
 * pode ser ajustado.
 */
export const PLANO_MOTO: ModeloItem[] = [
  { nome: "Troca de óleo do motor", intervaloKm: 3000, intervaloMeses: 6, marcoFixo: false },
  { nome: "Filtro de óleo", intervaloKm: 6000, intervaloMeses: 12, marcoFixo: false },
  {
    nome: "Corrente: limpar e lubrificar",
    intervaloKm: 1000,
    intervaloMeses: null,
    marcoFixo: false,
  },
  { nome: "Corrente: ajustar folga", intervaloKm: 3000, intervaloMeses: null, marcoFixo: false },
  {
    nome: "Pastilhas de freio (verificar)",
    intervaloKm: 5000,
    intervaloMeses: 6,
    marcoFixo: false,
  },
  { nome: "Pneus: calibragem e desgaste", intervaloKm: 1000, intervaloMeses: 1, marcoFixo: false },
  { nome: "Filtro de ar", intervaloKm: 10000, intervaloMeses: 12, marcoFixo: false },
  { nome: "Vela de ignição", intervaloKm: 10000, intervaloMeses: 12, marcoFixo: false },
  { nome: "Fluido de freio", intervaloKm: null, intervaloMeses: 24, marcoFixo: false },
];

/** Plano básico para qualquer carro (mesma observação do PLANO_MOTO). */
export const PLANO_CARRO: ModeloItem[] = [
  {
    nome: "Troca de óleo e filtro de óleo",
    intervaloKm: 10000,
    intervaloMeses: 12,
    marcoFixo: false,
  },
  { nome: "Filtro de ar do motor", intervaloKm: 10000, intervaloMeses: 12, marcoFixo: false },
  { nome: "Filtro do ar-condicionado", intervaloKm: 10000, intervaloMeses: 12, marcoFixo: false },
  { nome: "Pneus: calibragem e desgaste", intervaloKm: 1000, intervaloMeses: 1, marcoFixo: false },
  { nome: "Alinhamento e balanceamento", intervaloKm: 10000, intervaloMeses: 12, marcoFixo: false },
  { nome: "Rodízio dos pneus", intervaloKm: 10000, intervaloMeses: null, marcoFixo: false },
  {
    nome: "Pastilhas de freio (verificar)",
    intervaloKm: 10000,
    intervaloMeses: 12,
    marcoFixo: false,
  },
  { nome: "Filtro de combustível", intervaloKm: 20000, intervaloMeses: 24, marcoFixo: false },
  { nome: "Velas de ignição", intervaloKm: 30000, intervaloMeses: 36, marcoFixo: false },
  { nome: "Líquido de arrefecimento", intervaloKm: 40000, intervaloMeses: 24, marcoFixo: false },
  {
    nome: "Correia dentada (confira no manual)",
    intervaloKm: 50000,
    intervaloMeses: 48,
    marcoFixo: false,
  },
  { nome: "Fluido de freio", intervaloKm: null, intervaloMeses: 24, marcoFixo: false },
];

/** Para outros veículos: só o essencial; o resto o usuário adiciona. */
export const PLANO_OUTRO: ModeloItem[] = [
  { nome: "Troca de óleo", intervaloKm: 5000, intervaloMeses: 12, marcoFixo: false },
  { nome: "Revisão geral", intervaloKm: 10000, intervaloMeses: 12, marcoFixo: false },
];

/** Plano inicial criado junto com o veículo. */
export function planoPadrao(tipo: TipoVeiculo): ModeloItem[] {
  if (tipo === "carro") return PLANO_CARRO;
  if (tipo === "outro") return PLANO_OUTRO;
  return PLANO_MOTO;
}
