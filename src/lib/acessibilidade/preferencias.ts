import { z } from "zod";

/**
 * Preferências de acessibilidade. Ficam SÓ no aparelho (localStorage): não vão
 * para o servidor, porque podem revelar algo sobre a saúde da pessoa.
 * Viram atributos data-* no <html>, e o CSS faz o resto.
 */
export const CHAVE = "rodagem:acessibilidade";

export const preferenciasSchema = z.object({
  /** Tamanho do texto (e de tudo que é medido em rem). */
  texto: z.enum(["normal", "grande", "muito-grande"]).catch("normal"),
  /** Texto e bordas mais fortes. */
  contraste: z.enum(["normal", "alto"]).catch("normal"),
  /** Cores de status que não dependem de verde × vermelho. */
  cores: z.enum(["padrao", "daltonismo"]).catch("padrao"),
  /** Botões e áreas de toque maiores (mínimo 48 px), mais espaço entre eles. */
  alvos: z.enum(["normal", "grandes"]).catch("normal"),
  /** Uso com uma mão: a ação principal fica do lado do polegar. */
  mao: z.enum(["direita", "esquerda"]).catch("direita"),
  /** Animações: segue o sistema ou desliga. */
  animacao: z.enum(["sistema", "reduzida"]).catch("sistema"),
});

export type Preferencias = z.infer<typeof preferenciasSchema>;

export const PADRAO: Preferencias = preferenciasSchema.parse({});

/** Lê o que veio do armazenamento; qualquer valor estranho volta ao padrão. */
export function normalizar(bruto: unknown): Preferencias {
  const obj = typeof bruto === "object" && bruto !== null ? bruto : {};
  return preferenciasSchema.parse(obj);
}

/** Atributos aplicados no <html> (data-texto="grande", ...). */
export function atributos(p: Preferencias): Record<string, string> {
  return {
    "data-texto": p.texto,
    "data-contraste": p.contraste,
    "data-cores": p.cores,
    "data-alvos": p.alvos,
    "data-mao": p.mao,
    "data-animacao": p.animacao,
  };
}

/**
 * Script que roda antes da primeira pintura (no <head>), para a página já
 * abrir no tamanho e nas cores certas, sem "piscar". Mantenha curto.
 */
export const SCRIPT_INICIAL = `(function(){try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(CHAVE)})||"{}");var v={texto:["normal","grande","muito-grande"],contraste:["normal","alto"],cores:["padrao","daltonismo"],alvos:["normal","grandes"],mao:["direita","esquerda"],animacao:["sistema","reduzida"]};var h=document.documentElement;for(var k in v){var x=v[k].indexOf(p[k])>=0?p[k]:v[k][0];h.setAttribute("data-"+k,x);}}catch(e){}})();`;
