import type { ItemPlano } from "@/types/dominio";

type ModeloItem = Pick<ItemPlano, "nome" | "intervaloKm" | "intervaloMeses" | "marcoFixo">;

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
