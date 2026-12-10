import { Suspense } from "react";
import { Aviso } from "@/components/auth/partes";
import { Logo, SilhuetaVeiculo } from "@/components/marca";
import { Button, Card, Plate, Skeleton } from "@/components/ui";
import { sair } from "@/lib/auth/actions";
import { exigirUsuario } from "@/lib/auth/sessao";
import { createClient } from "@/lib/supabase/server";

/**
 * Início provisório: mostra o veículo cadastrado no primeiro acesso.
 * O painel de verdade (próximas revisões, resumo de gastos) chega no commit 8.
 */
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-5 py-10">
      <h1>
        <Logo tamanho={40} />
      </h1>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Inicio searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Inicio({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const usuario = await exigirUsuario();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: veiculos } = await supabase
    .from("veiculos")
    .select("id, tipo, nome, placa, km_atual")
    .order("created_at")
    .limit(10);

  const primeiroNome = usuario.nome?.split(" ")[0];

  return (
    <div className="grid gap-4">
      {params["bem-vindo"] === "1" && (
        <Aviso tom="sucesso">
          Tudo pronto{primeiroNome ? `, ${primeiroNome}` : ""}! Seu veículo foi cadastrado.
        </Aviso>
      )}
      <p className="text-title font-semibold">Olá{primeiroNome ? `, ${primeiroNome}` : ""}!</p>

      {veiculos?.map((v) => (
        <Card key={v.id} className="grid gap-4">
          <div className="flex items-center gap-4">
            {v.tipo === "outro" ? (
              <span
                className="grid size-16 place-items-center rounded-control bg-accent-soft text-title"
                aria-hidden
              >
                <span className="text-caption font-semibold">Outro</span>
              </span>
            ) : (
              <SilhuetaVeiculo tipo={v.tipo} className="h-12 w-20 shrink-0 text-accent" />
            )}
            <div className="grid min-w-0 gap-0.5">
              <p className="truncate text-body font-semibold">{v.nome}</p>
              <p className="tabular text-caption text-ink-muted">
                {v.km_atual != null
                  ? `${v.km_atual.toLocaleString("pt-BR")} km`
                  : "Km não informado"}
              </p>
            </div>
          </div>
          {v.placa && <Plate value={v.placa} />}
        </Card>
      ))}

      <p className="text-caption text-ink-muted">
        Abastecimentos, manutenções e alertas chegam nas próximas etapas. Você entrou como{" "}
        {usuario.email}.
      </p>
      <form action={sair}>
        <Button type="submit" variant="secondary">
          Sair
        </Button>
      </form>
    </div>
  );
}
