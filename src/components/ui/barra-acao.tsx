import { cn } from "@/lib/cn";

/**
 * Mantém o botão principal sempre visível na parte de baixo da tela, ao
 * alcance do polegar, mesmo em formulários longos (uso com uma mão).
 * `acimaDaNav`: nas telas com a navegação do rodapé.
 */
export function BarraAcao({
  children,
  acimaDaNav = false,
  className,
}: {
  children: React.ReactNode;
  acimaDaNav?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky z-10 -mx-5 grid gap-2 bg-bg/95 px-5 pt-3 pb-3 backdrop-blur print:static",
        acimaDaNav
          ? "bottom-[calc(var(--altura-nav)+env(safe-area-inset-bottom))]"
          : "bottom-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {children}
    </div>
  );
}
