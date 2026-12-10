import Link from "next/link";
import { Logo } from "@/components/marca";

/** Moldura das telas de conta: marca no topo, conteúdo centralizado, links legais no rodapé. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="mb-8">
        <Logo />
      </header>

      <main id="conteudo" className="flex-1">
        {children}
      </main>

      <footer className="mt-10 flex justify-center gap-4 text-caption text-ink-muted">
        <Link href="/termos" className="underline-offset-4 hover:underline">
          Termos de Uso
        </Link>
        <Link href="/privacidade" className="underline-offset-4 hover:underline">
          Privacidade
        </Link>
        <Link href="/ajustes" className="underline-offset-4 hover:underline">
          Ajustes de leitura
        </Link>
      </footer>
    </div>
  );
}
