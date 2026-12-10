"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import { cn } from "@/lib/cn";

const ITENS = [
  {
    href: "/",
    rotulo: "Início",
    icone: "M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  },
  {
    href: "/abastecer",
    rotulo: "Abastecer",
    icone:
      "M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M7 8h5m3 4h2a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V9l-3-3",
  },
  {
    href: "/manutencao",
    rotulo: "Manutenção",
    icone: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z",
  },
  {
    href: "/viagem",
    rotulo: "Viagem",
    icone:
      "M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12-12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 18h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16",
  },
] as const;

const MOLA = { type: "spring", stiffness: 520, damping: 40, mass: 0.9 } as const;

/**
 * Dock grafite flutuante, centralizado em qualquer largura (celular, iPhone com notch, tablet).
 * - A aba atual abre uma pílula de couro com o nome; as outras mostram só o ícone
 *   (o nome continua lá para leitores de tela).
 * - Com "texto grande" nos Ajustes, todas as abas mostram o nome (CSS em globals.css).
 * - Canhoto: ordem espelhada. Animação respeita "reduzir movimento".
 * - Fora do dock os toques passam para a tela (pointer-events).
 */
export function NavInferior() {
  const atual = usePathname();
  return (
    <nav aria-label="Principal" className="dock print:hidden">
      <LayoutGroup id="dock">
        <ul className="dock-lista mao-espelhar">
          {ITENS.map((item) => {
            const ativo = item.href === "/" ? atual === "/" : atual.startsWith(item.href);
            return (
              <motion.li key={item.href} layout transition={MOLA} className="dock-item">
                <Link
                  href={item.href}
                  aria-current={ativo ? "page" : undefined}
                  className={cn("dock-link", ativo ? "text-accent-ink" : "dock-link-inativo")}
                >
                  {ativo && (
                    <motion.span
                      layoutId="dock-ativo"
                      transition={MOLA}
                      className="absolute inset-0 -z-10 rounded-full bg-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.18)]"
                      aria-hidden
                    />
                  )}
                  <svg
                    viewBox="0 0 24 24"
                    className="size-6 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={ativo ? 2.1 : 1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d={item.icone} />
                  </svg>
                  <span className={ativo ? "dock-rotulo" : "dock-rotulo dock-rotulo-oculto"}>
                    {item.rotulo}
                  </span>
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
