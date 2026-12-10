import Link from "next/link";
import { Suspense } from "react";
import { IconeVeiculo } from "@/components/app/seletor-veiculo";
import { Aviso } from "@/components/auth/partes";
import { BotaoSair } from "@/components/pwa/botao-sair";
import { Card, EmptyState, Plate, Progress, Skeleton, Stat, estiloBotao } from "@/components/ui";
import { calcularConsumo, estimarAutonomia, situacaoItem } from "@/lib/calculos";
import { hojeNoBrasil } from "@/lib/datas";
import { fmtData, fmtKm, fmtKml, fmtLitros, fmtReais } from "@/lib/formato";
import { itensDoPlano, manutencoesDoVeiculo } from "@/lib/manutencoes/dados";
import { abastecimentosDoVeiculo, contextoVeiculo } from "@/lib/veiculos/dados";

/** Início: o veículo atual, autonomia, consumo e últimos abastecimentos. */
export default function Inicio({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<Skeleton className="h-80" />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

async function Conteudo({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const [{ usuario, atual, supabase }, params] = await Promise.all([
    contextoVeiculo(),
    searchParams,
  ]);
  if (!atual) return null;

  const [abastecimentos, itens, manutencoes] = await Promise.all([
    abastecimentosDoVeiculo(supabase, atual.id),
    itensDoPlano(supabase, atual.id),
    manutencoesDoVeiculo(supabase, atual.id),
  ]);
  const hoje = hojeNoBrasil();
  const situacoes = itens.map((i) => situacaoItem(i, manutencoes, atual.kmAtual, hoje).status);
  const vencidos = situacoes.filter((s) => s === "vencido").length;
  const emBreve = situacoes.filter((s) => s === "em-breve").length;
  const { media } = calcularConsumo(abastecimentos);
  const autonomia = estimarAutonomia(abastecimentos, atual.kmAtual, atual.capacidadeTanque);
  const primeiroNome = usuario.nome?.split(" ")[0];

  return (
    <div className="grid gap-4">
      {params["bem-vindo"] === "1" && (
        <Aviso tom="sucesso">
          Tudo pronto{primeiroNome ? `, ${primeiroNome}` : ""}! Seu veículo foi cadastrado.
        </Aviso>
      )}
      {params.salvo === "1" && <Aviso tom="sucesso">Abastecimento registrado.</Aviso>}
      {params.offline === "1" && (
        <Aviso tom="info">
          Sem sinal agora: o abastecimento ficou guardado no aparelho e será enviado sozinho.
        </Aviso>
      )}

      {(vencidos > 0 || emBreve > 0) && (
        <Link
          href="/manutencao"
          className="block rounded-card focus-visible:ring-4 focus-visible:ring-accent/30 focus-visible:outline-none"
        >
          <Aviso tom={vencidos > 0 ? "erro" : "info"}>
            {vencidos > 0
              ? `${vencidos === 1 ? "1 manutenção vencida" : `${vencidos} manutenções vencidas`}`
              : `${emBreve === 1 ? "1 manutenção" : `${emBreve} manutenções`} perto de vencer`}
            {vencidos > 0 && emBreve > 0 ? ` e ${emBreve} perto de vencer` : ""}. Toque para ver.
          </Aviso>
        </Link>
      )}

      <Card className="grid gap-5">
        <div className="flex items-center gap-4">
          <IconeVeiculo tipo={atual.tipo} className="h-12 w-20 shrink-0 text-accent" />
          <div className="grid min-w-0 gap-0.5">
            <p className="text-title font-semibold break-words">{atual.nome}</p>
            <p className="tabular text-caption text-ink-muted">
              {atual.kmAtual != null ? fmtKm(atual.kmAtual) : "Km não informado"}
            </p>
          </div>
        </div>
        {atual.placa && <Plate value={atual.placa} className="justify-self-start" />}

        {autonomia ? (
          <div className="grid gap-2">
            <div className="flex items-baseline justify-between">
              <span className="text-caption text-ink-muted">Autonomia estimada</span>
              <span className="tabular font-semibold">≈ {fmtKm(autonomia.km)}</span>
            </div>
            <Progress
              value={autonomia.fracao}
              tone={
                autonomia.fracao < 0.15 ? "danger" : autonomia.fracao < 0.3 ? "warning" : "success"
              }
              label="Combustível estimado no tanque"
            />
            <p className="text-caption text-ink-muted">
              Cerca de {fmtLitros(autonomia.litros)} no tanque, pela sua média. É uma estimativa.
            </p>
          </div>
        ) : (
          <p className="text-caption text-ink-muted">
            {atual.capacidadeTanque
              ? "A autonomia aparece depois de dois abastecimentos com tanque cheio."
              : "Informe a capacidade do tanque para ver a autonomia estimada."}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Stat label="Consumo médio" value={media ? fmtKml(media) : "—"} />
          <Stat label="Abastecimentos" value={String(abastecimentos.length)} />
        </div>

        <Link href="/abastecer" className={estiloBotao("accent", "lg")}>
          Registrar abastecimento
        </Link>
      </Card>

      <section className="grid gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-body font-semibold">Últimos abastecimentos</h2>
          <Link
            href="/relatorio"
            className="inline-flex min-h-[var(--alvo-min)] items-center text-caption font-semibold text-accent underline-offset-4 hover:underline"
          >
            Histórico completo
          </Link>
        </div>
        {abastecimentos.length === 0 ? (
          <EmptyState
            title="Nenhum abastecimento ainda"
            description="Registre o próximo tanque para começar a medir o consumo."
          />
        ) : (
          <ul className="grid divide-y divide-line rounded-card bg-surface px-4 shadow-soft">
            {abastecimentos.slice(0, 5).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                <div className="grid min-w-0">
                  <span className="text-body font-medium">{fmtData(a.data)}</span>
                  <span className="text-caption break-words text-ink-muted">
                    {fmtKm(a.km)} · {fmtLitros(a.litros)}
                    {a.posto ? ` · ${a.posto}` : ""}
                    {a.tanqueCheio ? "" : " · parcial"}
                  </span>
                </div>
                <span className="shrink-0 tabular font-semibold">
                  {a.valorTotal != null ? fmtReais(a.valorTotal) : "—"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <BotaoSair userId={usuario.id} />
    </div>
  );
}
