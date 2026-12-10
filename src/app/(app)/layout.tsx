import Link from "next/link";
import { Suspense } from "react";
import { NavInferior } from "@/components/app/nav-inferior";
import { SeletorVeiculo } from "@/components/app/seletor-veiculo";
import { Sincronizador } from "@/components/pwa/sincronizador";
import { Logo } from "@/components/marca";
import { Skeleton, estiloBotao } from "@/components/ui";
import { contextoVeiculo } from "@/lib/veiculos/dados";

/** Moldura da área logada: cabeçalho com o seletor de veículo e navegação no rodapé. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto min-h-dvh max-w-md px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-nav print:max-w-none print:p-0">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 print:hidden">
        <Link href="/" aria-label="Rodagem, início">
          <Logo tamanho={32} />
        </Link>
        <div className="flex max-w-full min-w-0 items-center gap-1.5">
          <Suspense fallback={<Skeleton className="h-10 w-36 rounded-full" />}>
            <Seletor />
          </Suspense>
          <Link
            href="/ajustes"
            aria-label="Ajustes"
            title="Ajustes"
            className={estiloBotao("ghost", "icon")}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M4 6h10m4 0h2M4 12h4m4 0h8M4 18h12m4 0h0M16 4v4M10 10v4M18 16v4" />
            </svg>
          </Link>
        </div>
      </header>
      <Suspense>
        <Fila />
      </Suspense>
      <main id="conteudo">{children}</main>
      <NavInferior />
    </div>
  );
}

async function Fila() {
  const { usuario } = await contextoVeiculo();
  return <Sincronizador userId={usuario.id} />;
}

async function Seletor() {
  const { veiculos, atual } = await contextoVeiculo();
  if (!atual) return null;
  return (
    <SeletorVeiculo
      veiculos={veiculos.map(({ id, tipo, nome, placa }) => ({ id, tipo, nome, placa }))}
      atualId={atual.id}
    />
  );
}
