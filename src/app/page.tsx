import { Suspense } from "react";
import { Button, Card, Skeleton } from "@/components/ui";
import { Logo } from "@/components/marca";
import { sair } from "@/lib/auth/actions";
import { exigirUsuario } from "@/lib/auth/sessao";

/**
 * Início provisório: confirma que o login funcionou.
 * O painel de verdade (próximas revisões, resumo de gastos) chega no commit 8,
 * e o primeiro acesso (perfil e moto) no commit 5.
 */
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-5 py-10">
      <h1>
        <Logo tamanho={40} />
      </h1>
      <Suspense fallback={<Skeleton className="h-28" />}>
        <Boasvindas />
      </Suspense>
    </main>
  );
}

async function Boasvindas() {
  const usuario = await exigirUsuario();
  return (
    <Card className="grid gap-4">
      <div className="grid gap-1">
        <p className="text-title font-semibold">
          Olá{usuario.nome ? `, ${usuario.nome.split(" ")[0]}` : ""}!
        </p>
        <p className="text-caption text-ink-muted">
          Você entrou como {usuario.email}. O cadastro da moto chega na próxima etapa.
        </p>
      </div>
      <form action={sair}>
        <Button type="submit" variant="secondary">
          Sair
        </Button>
      </form>
    </Card>
  );
}
