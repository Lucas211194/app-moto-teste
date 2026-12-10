import Link from "next/link";
import { Suspense } from "react";
import { NavInferior } from "@/components/app/nav-inferior";
import { SeletorVeiculo } from "@/components/app/seletor-veiculo";
import { Sincronizador } from "@/components/pwa/sincronizador";
import { Logo } from "@/components/marca";
import { Skeleton } from "@/components/ui";
import { contextoVeiculo } from "@/lib/veiculos/dados";

/** Moldura da área logada: cabeçalho com o seletor de veículo e navegação no rodapé. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto min-h-dvh max-w-md px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-nav print:max-w-none print:p-0">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 print:hidden">
        <Link href="/" aria-label="Rodagem, início">
          <Logo tamanho={32} />
        </Link>
        <Suspense fallback={<Skeleton className="h-10 w-36 rounded-full" />}>
          <Seletor />
        </Suspense>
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
