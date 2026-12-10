import { PularAbertura } from "./pular-abertura";

/**
 * Traçado do "R" como estrada: a linha central da pista. O asfalto é um traço
 * largo e a faixa tracejada é o mesmo caminho, fino e pontilhado. Os finais
 * passam do chão (y = 202) e são cortados reto, como no logo.
 */
const ESTRADA =
  "M73 214V95Q73 72 96 72H140C158 72 170 88 170 105C170 121 160 132 145 138C129 145 123 161 136 175L173 214";

/**
 * Abertura animada: a câmera começa dentro da estrada, com a faixa passando,
 * e vai se afastando até a estrada virar o "R" do Rodagem. Só CSS (roda antes
 * de o JavaScript carregar); um toque ou tecla pula. Ver globals.css (.abertura).
 */
export function Abertura() {
  return (
    <div className="abertura" aria-hidden="true">
      <div className="abertura-cena">
        <svg viewBox="48 47 147 160" className="abertura-r">
          <defs>
            <clipPath id="abertura-chao">
              <rect x="0" y="0" width="240" height="202" />
            </clipPath>
          </defs>
          <g className="abertura-camera">
            <g clipPath="url(#abertura-chao)" fill="none">
              <path d={ESTRADA} className="abertura-asfalto" />
              <path d={ESTRADA} className="abertura-faixa" />
            </g>
          </g>
        </svg>
        <span className="abertura-nome">Rodagem</span>
      </div>
      <PularAbertura />
    </div>
  );
}
