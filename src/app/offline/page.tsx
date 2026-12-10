import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { estiloBotao } from "@/components/ui";

export const metadata: Metadata = { title: "Sem conexão" };

/** Mostrada pelo service worker quando não há sinal e a página não está guardada. */
export default function OfflinePage() {
  return (
    <main
      id="conteudo"
      className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-5 text-center"
    >
      <Image src="/imagens/logo-simbolo.png" alt="" width={48} height={60} className="mx-auto" />
      <h1 className="text-display font-semibold tracking-tight">Sem conexão</h1>
      <p className="text-body text-ink-muted">
        Você ainda pode registrar um abastecimento: ele fica guardado no aparelho e é enviado quando
        o sinal voltar.
      </p>
      <Link href="/abastecer" className={estiloBotao("accent", "lg")}>
        Registrar abastecimento
      </Link>
    </main>
  );
}
