/**
 * Abertura animada do Rodagem (a estrada que vira o "R").
 *
 * Roda uma vez por sessão: ao abrir o app (ou uma aba nova). Não roda quando a
 * pessoa pediu menos movimento (no sistema ou nos Ajustes). A decisão é tomada
 * antes da primeira pintura, então nada pisca. A marca guardada é só "já vi a
 * abertura nesta sessão", sem dado pessoal.
 *
 * Precisa rodar DEPOIS do SCRIPT_INICIAL (que aplica data-animacao no <html>).
 */
export const CHAVE_ABERTURA = "rodagem:abertura";

export const SCRIPT_ABERTURA = `(function(){var h=document.documentElement;try{var menos=matchMedia("(prefers-reduced-motion: reduce)").matches||h.getAttribute("data-animacao")==="reduzida";if(menos||sessionStorage.getItem(${JSON.stringify(CHAVE_ABERTURA)})){h.setAttribute("data-abertura","pular");return;}sessionStorage.setItem(${JSON.stringify(CHAVE_ABERTURA)},"1");}catch(e){h.setAttribute("data-abertura","pular");}})();`;
