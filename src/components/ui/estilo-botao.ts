import { cn } from "@/lib/cn";

export type Variant = "primary" | "accent" | "secondary" | "ghost" | "danger";
export type Size = "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-ink",
  accent: "bg-accent text-accent-ink",
  secondary: "bg-surface text-ink border border-line",
  ghost: "bg-transparent text-ink hover:bg-surface-2",
  danger: "bg-transparent text-danger hover:bg-danger-soft",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-4 text-body",
  lg: "h-13 px-5 text-body w-full",
  icon: "size-11 min-w-[var(--alvo-min)]",
};

/**
 * Classes do botão, para usar também em <Link> com cara de botão
 * (sem aninhar <button> dentro de <a>). Funciona em Server Components.
 */
export function estiloBotao(variant: Variant = "primary", size: Size = "md") {
  return cn(
    // min-h segue o Ajuste "botões maiores" (48 px ou mais)
    "inline-flex min-h-[var(--alvo-min)] shrink-0 items-center justify-center gap-2 rounded-control font-semibold",
    "transition-colors duration-150 select-none disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    sizes[size],
  );
}
