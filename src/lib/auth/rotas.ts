/** Rotas de autenticação e regras de acesso usadas pelo proxy e pelas telas. */

export const ROTA_LOGIN = "/login";
export const ROTA_INICIAL = "/";
export const ROTA_ACEITE = "/aceitar-termos";
export const ROTA_NOVA_SENHA = "/nova-senha";
export const ROTA_BOAS_VINDAS = "/boas-vindas";

/** Telas para quem NÃO está logado. Quem já entrou é mandado para o início. */
const SO_VISITANTES = ["/login", "/cadastro", "/esqueci-senha"];

/** Rotas abertas a todos (com ou sem login). */
const PUBLICAS = ["/auth", "/termos", "/privacidade", "/ui-kit", "/offline", "/ajustes"];

function comecaCom(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function rotaSoParaVisitantes(pathname: string) {
  return SO_VISITANTES.some((base) => comecaCom(pathname, base));
}

export function rotaPublica(pathname: string) {
  return PUBLICAS.some((base) => comecaCom(pathname, base)) || rotaSoParaVisitantes(pathname);
}

/**
 * Aceita só caminhos internos ("/algo"). Impede o redirecionamento aberto
 * (open redirect), em que um link malicioso manda o usuário para outro site
 * depois do login: "//site.com", "/\\site.com", "https://..." viram o início.
 */
export function destinoSeguro(valor: unknown, padrao: string = ROTA_INICIAL): string {
  if (typeof valor !== "string" || valor.length === 0 || valor.length > 200) return padrao;
  if (!valor.startsWith("/") || valor.startsWith("//") || valor.startsWith("/\\")) return padrao;
  if (/[\u0000-\u001f\\]/.test(valor)) return padrao;
  // Depois do login não faz sentido voltar para uma tela de visitante.
  const caminho = valor.split(/[?#]/)[0];
  if (rotaSoParaVisitantes(caminho)) return padrao;
  return valor;
}
