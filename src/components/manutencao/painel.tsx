import Link from "next/link";
import { Aviso } from "@/components/auth/partes";
import { Card, EmptyState, StatusTag, estiloBotao } from "@/components/ui";
import type { SituacaoItem } from "@/lib/calculos";
import { fmtData, fmtKm, fmtReais } from "@/lib/formato";
import { ROTULO_STATUS, textoSituacao } from "@/lib/manutencoes/texto";
import type { Manutencao } from "@/types/dominio";

interface Props {
  veiculo: { nome: string; kmAtual: number | null };
  /** Itens do plano já ordenados do mais urgente para o menos urgente. */
  situacoes: { id: string; nome: string; s: SituacaoItem }[];
  manutencoes: Manutencao[];
  /** id do item do plano → nome. */
  nomes: Record<string, string>;
  salvo: boolean;
  urgentes: number;
}

/** Tela de manutenção: próximos serviços (com prazo) e últimas manutenções. */
export function PainelManutencao({
  veiculo: atual,
  situacoes,
  manutencoes,
  nomes,
  salvo,
  urgentes,
}: Props) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-1.5">
        <h1 className="text-display font-semibold tracking-tight">Manutenção</h1>
        <p className="text-body text-ink-muted">
          {atual.nome}
          {atual.kmAtual != null ? ` · ${fmtKm(atual.kmAtual)}` : ""}
        </p>
      </div>

      {salvo && <Aviso tom="sucesso">Manutenção registrada.</Aviso>}
      {urgentes > 0 && (
        <Aviso tom="info">
          {urgentes === 1
            ? "1 serviço precisa de atenção."
            : `${urgentes} serviços precisam de atenção.`}
        </Aviso>
      )}

      <Link href="/manutencao/nova" className={estiloBotao("accent", "lg")}>
        Registrar manutenção
      </Link>

      <section className="grid gap-2" aria-labelledby="titulo-proximos">
        <h2 id="titulo-proximos" className="text-body font-semibold">
          Próximos serviços
        </h2>
        {situacoes.length === 0 ? (
          <EmptyState
            title="Sem plano de manutenção"
            description="Este veículo ainda não tem itens de revisão cadastrados."
          />
        ) : (
          <ul className="grid divide-y divide-line rounded-card bg-surface px-4 shadow-soft">
            {situacoes.map(({ id, nome, s }) => (
              <li key={id} className="grid gap-1.5 py-3.5">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                  <span className="min-w-0 font-medium break-words">{nome}</span>
                  <StatusTag tone={ROTULO_STATUS[s.status].tom}>
                    {ROTULO_STATUS[s.status].texto}
                  </StatusTag>
                </div>
                <span className="text-caption text-ink-muted">{textoSituacao(s)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-2" aria-labelledby="titulo-historico">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="titulo-historico" className="text-body font-semibold">
            Últimas manutenções
          </h2>
          <Link
            href="/relatorio"
            className="inline-flex min-h-[var(--alvo-min)] items-center text-caption font-semibold text-accent underline-offset-4 hover:underline"
          >
            Relatório completo
          </Link>
        </div>
        {manutencoes.length === 0 ? (
          <EmptyState
            title="Nenhuma manutenção ainda"
            description="Registre a próxima troca de óleo ou revisão para acompanhar os prazos."
          />
        ) : (
          <ul className="grid gap-3">
            {manutencoes.map((m) => (
              <li key={m.id}>
                <Card className="grid gap-2 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-semibold">{fmtData(m.data)}</span>
                    <span className="tabular font-semibold">
                      {m.valor != null ? fmtReais(m.valor) : "—"}
                    </span>
                  </div>
                  <span className="text-caption text-ink-muted">
                    {[m.km != null ? fmtKm(m.km) : null, m.oficina].filter(Boolean).join(" · ") ||
                      "Sem km nem oficina"}
                  </span>
                  {(m.itens.length > 0 || m.descricao) && (
                    <ul className="grid gap-1 text-caption">
                      {m.itens.map((id) => (
                        <li key={id} className="break-words">
                          • {nomes[id] ?? "Item removido do plano"}
                        </li>
                      ))}
                      {m.descricao && <li className="break-words">• {m.descricao}</li>}
                    </ul>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
