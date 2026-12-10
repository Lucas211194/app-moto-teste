import { EmptyState } from "@/components/ui";
import { fmtData, fmtKm, fmtKml, fmtReais } from "@/lib/formato";
import type { Veiculo } from "@/types/dominio";
import { BotaoImprimir } from "./botao-imprimir";

const TIPO: Record<string, string> = { moto: "Moto", carro: "Carro", outro: "Veículo" };

export interface ManutencaoRelatorio {
  id: string;
  data: string;
  km: number | null;
  descricao: string | null;
  valor: number | null;
  oficina: string | null;
  /** Itens do plano feitos nesta manutenção. */
  itens: string[];
}

/** Relatório de manutenção (tela + impressão/PDF). Só apresentação, sem buscar dados. */
export function RelatorioVeiculo({
  veiculo: atual,
  hoje,
  media,
  manutencoes,
}: {
  veiculo: Pick<Veiculo, "nome" | "tipo" | "placa" | "kmAtual">;
  hoje: string;
  media: number | null;
  manutencoes: ManutencaoRelatorio[];
}) {
  const totalManutencao = manutencoes.reduce((s, m) => s + (m.valor ?? 0), 0);

  return (
    <article className="grid gap-6 print:gap-5">
      <header className="grid gap-4 border-b border-line pb-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-caption font-semibold tracking-[0.12em] text-accent uppercase">
            Histórico de manutenção
          </p>
          <p className="text-caption text-ink-muted">Rodagem · {fmtData(hoje)}</p>
        </div>
        <div className="grid gap-1">
          <h1 className="text-display font-semibold tracking-tight">{atual.nome}</h1>
          <p className="text-body text-ink-muted">
            {TIPO[atual.tipo] ?? "Veículo"}
            {atual.placa ? ` · Placa ${atual.placa}` : ""}
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-3">
          <Dado rotulo="Km atual" valor={atual.kmAtual != null ? fmtKm(atual.kmAtual) : "—"} />
          <Dado rotulo="Manutenções" valor={String(manutencoes.length)} />
          <Dado rotulo="Consumo médio" valor={media ? fmtKml(media) : "—"} />
        </dl>
      </header>

      <BotaoImprimir />

      <section className="grid gap-3">
        <h2 className="text-title font-semibold">Revisões e trocas</h2>
        {manutencoes.length === 0 ? (
          <EmptyState
            title="Nenhuma manutenção registrada"
            description="As manutenções que você registrar aparecem aqui, prontas para mostrar na hora de vender o veículo."
          />
        ) : (
          <ol className="grid">
            {manutencoes.map((m) => (
              <li
                key={m.id}
                className="quebra-evitar grid grid-cols-[5.5rem_1fr] gap-3 border-b border-line py-3"
              >
                <div className="grid content-start gap-0.5">
                  <span className="tabular text-caption font-semibold">{fmtData(m.data)}</span>
                  {m.km != null && (
                    <span className="tabular text-caption text-ink-muted">{fmtKm(m.km)}</span>
                  )}
                </div>
                <div className="grid gap-1">
                  {m.itens.length > 0 && <p className="font-semibold">{m.itens.join(" · ")}</p>}
                  {m.descricao && <p className="text-caption">{m.descricao}</p>}
                  <p className="text-caption text-ink-muted">
                    {[m.oficina, m.valor != null ? fmtReais(m.valor) : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
        {manutencoes.length > 0 && (
          <p className="flex justify-between text-body font-semibold">
            <span>Total investido em manutenção</span>
            <span className="tabular">{fmtReais(totalManutencao)}</span>
          </p>
        )}
      </section>

      <footer className="text-caption text-ink-muted">
        Registros feitos pelo próprio dono no app Rodagem. Notas fiscais e o manual de manutenção do
        fabricante complementam este histórico.
      </footer>
    </article>
  );
}

function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="grid gap-0.5 rounded-control bg-surface p-3 shadow-soft print:border print:border-line">
      <dt className="text-caption text-ink-muted">{rotulo}</dt>
      <dd className="tabular font-semibold">{valor}</dd>
    </div>
  );
}
