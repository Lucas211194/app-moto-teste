import Link from "next/link";

/** Moldura das telas de conta: marca no topo, conteúdo centralizado, links legais no rodapé. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="mb-8 flex items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-control bg-primary text-sm font-bold text-primary-ink"
        >
          MM
        </span>
        <span className="text-body font-semibold">Minha Moto</span>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-10 flex justify-center gap-4 text-caption text-ink-muted">
        <Link href="/termos" className="underline-offset-4 hover:underline">
          Termos de Uso
        </Link>
        <Link href="/privacidade" className="underline-offset-4 hover:underline">
          Privacidade
        </Link>
      </footer>
    </div>
  );
}
