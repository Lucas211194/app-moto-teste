"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
    href: "/relatorio",
    rotulo: "Histórico",
    icone: "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm7 0v5h5M9 13h7M9 17h5",
  },
  {
    href: "/ajustes",
    rotulo: "Ajustes",
    icone: "M4 6h10m4 0h2M4 12h4m4 0h8M4 18h12m4 0h0M16 4v4M10 10v4M18 16v4",
  },
] as const;

/** Barra de navegação no rodapé (alcance do polegar). Canhoto: ordem espelhada pelo Ajuste. */
export function NavInferior() {
  const atual = usePathname();
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur print:hidden"
    >
      <ul className="mao-espelhar mx-auto flex max-w-md">
        {ITENS.map((item) => {
          const ativo = item.href === "/" ? atual === "/" : atual.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={ativo ? "page" : undefined}
                className={cn(
                  "flex h-[var(--altura-nav)] flex-col items-center justify-center gap-1 px-1 text-center text-caption leading-tight font-semibold",
                  ativo ? "text-accent" : "text-ink-muted",
                )}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d={item.icone} />
                </svg>
                {item.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
