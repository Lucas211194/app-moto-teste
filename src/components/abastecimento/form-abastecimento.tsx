"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Aviso } from "@/components/auth/partes";
import { BarraAcao, Button, Input } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  lerNumero,
  marcarEdicao,
  recalcular,
  type CampoValor,
  type Valores,
} from "@/lib/abastecimentos/campos";
import { enviarOuGuardar } from "@/lib/offline/enviar";
import type { EntradaAbastecimento } from "@/lib/abastecimentos/validacao";
import { fmtKm } from "@/lib/formato";

interface Props {
  veiculo: { id: string; nome: string; kmAtual: number | null };
  postos: string[];
  hoje: string;
  /** Dono da fila offline (sem sinal, o registro fica guardado no aparelho). */
  userId: string;
}

const ROTULOS: Record<CampoValor, { label: string; suffix: string; placeholder: string }> = {
  litros: { label: "Litros", suffix: "L", placeholder: "0,00" },
  valorTotal: { label: "Valor total", suffix: "R$", placeholder: "0,00" },
  precoLitro: { label: "Preço por litro", suffix: "R$/L", placeholder: "0,000" },
};

export function FormAbastecimento({ veiculo, postos, hoje, userId }: Props) {
  const router = useRouter();
  const listaPostos = useId();
  const [pendente, iniciar] = useTransition();
  const [data, setData] = useState(hoje);
  const [km, setKm] = useState("");
  const [valores, setValores] = useState<Valores>({ litros: "", valorTotal: "", precoLitro: "" });
  const [ordem, setOrdem] = useState<CampoValor[]>([]);
  const [calculado, setCalculado] = useState<CampoValor | null>(null);
  const [tanqueCheio, setTanqueCheio] = useState(true);
  const [posto, setPosto] = useState("");
  const [erros, setErros] = useState<Partial<Record<string, string>>>({});
  const [mensagem, setMensagem] = useState<string | null>(null);

  const kmNumero = lerNumero(km.replace(/\./g, ""));
  const kmMenor = kmNumero != null && veiculo.kmAtual != null && kmNumero < veiculo.kmAtual;

  function editarValor(campo: CampoValor, texto: string) {
    const novaOrdem = marcarEdicao(ordem, campo);
    const r = recalcular({ ...valores, [campo]: texto }, novaOrdem);
    setOrdem(novaOrdem);
    setValores(r.valores);
    setCalculado(r.calculado);
  }

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErros({});
    setMensagem(null);

    const litros = lerNumero(valores.litros);
    const entrada: EntradaAbastecimento = {
      id: crypto.randomUUID(),
      veiculoId: veiculo.id,
      data,
      km: kmNumero ?? Number.NaN,
      litros: litros ?? Number.NaN,
      valorTotal: lerNumero(valores.valorTotal),
      tanqueCheio,
      posto,
    };
    if (kmNumero == null) return setErros({ km: "Informe o km do painel." });
    if (litros == null)
      return setErros({ litros: "Informe os litros (ou o valor e o preço por litro)." });

    iniciar(async () => {
      try {
        const r = await enviarOuGuardar(entrada, userId);
        if (r.ok) {
          router.push("offline" in r ? "/?offline=1" : "/?salvo=1");
          router.refresh();
          return;
        }
        if (r.erros) setErros(r.erros);
        if (r.mensagem) setMensagem(r.mensagem);
      } catch {
        setMensagem("Não foi possível salvar agora. Tente de novo em instantes.");
      }
    });
  }

  return (
    <form onSubmit={salvar} className="grid grid-cols-[minmax(0,1fr)] gap-5" noValidate>
      <div className="grid gap-1.5">
        <h1 className="text-display font-semibold tracking-tight">Abastecimento</h1>
        <p className="text-body text-ink-muted">{veiculo.nome}</p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-3">
        <Input
          label="Data"
          name="data"
          type="date"
          value={data}
          max={hoje}
          onChange={(e) => setData(e.target.value)}
          error={erros.data}
        />
        <Input
          label="Km no painel"
          name="km"
          inputMode="numeric"
          autoComplete="off"
          placeholder={veiculo.kmAtual != null ? String(veiculo.kmAtual) : "0"}
          value={km}
          onChange={(e) => setKm(e.target.value)}
          error={erros.km}
        />
      </div>
      {kmMenor && (
        <Aviso tom="info">
          Esse km é menor que a última leitura ({fmtKm(veiculo.kmAtual!)}). Confira o painel antes
          de salvar.
        </Aviso>
      )}

      <fieldset className="grid gap-3 rounded-card border border-line bg-surface p-4">
        <legend className="px-1 text-caption font-medium text-ink-muted">
          Preencha dois; o terceiro é calculado
        </legend>
        {(["litros", "valorTotal", "precoLitro"] as const).map((campo) => (
          <Input
            key={campo}
            label={ROTULOS[campo].label}
            name={campo}
            inputMode="decimal"
            autoComplete="off"
            placeholder={ROTULOS[campo].placeholder}
            suffix={ROTULOS[campo].suffix}
            value={valores[campo]}
            onChange={(e) => editarValor(campo, e.target.value)}
            hint={calculado === campo ? "Calculado automaticamente" : undefined}
            error={erros[campo]}
            className={cn("tabular", calculado === campo && "bg-accent-soft/60")}
          />
        ))}
      </fieldset>

      <label className="flex items-center justify-between gap-4 rounded-card border border-line bg-surface p-4">
        <span className="grid gap-0.5">
          <span className="font-semibold">Encheu o tanque?</span>
          <span className="text-caption text-ink-muted">Tanque cheio permite medir o consumo.</span>
        </span>
        <input
          type="checkbox"
          checked={tanqueCheio}
          onChange={(e) => setTanqueCheio(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-accent peer-focus-visible:ring-4 peer-focus-visible:ring-accent/20 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
        />
      </label>

      <div className="grid gap-1.5">
        <Input
          label="Posto (opcional)"
          name="posto"
          list={listaPostos}
          autoComplete="off"
          maxLength={80}
          placeholder={postos[0] ? `Ex.: ${postos[0]}` : "Ex.: Posto da avenida"}
          value={posto}
          onChange={(e) => setPosto(e.target.value)}
          error={erros.posto}
        />
        <datalist id={listaPostos}>
          {postos.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
        {postos.length > 0 && (
          <div className="flex flex-wrap gap-2" aria-label="Postos recentes">
            {postos.slice(0, 4).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPosto(p)}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full border px-3.5 text-caption transition-colors",
                  posto === p
                    ? "border-accent bg-accent-soft text-ink"
                    : "border-line text-ink-muted",
                )}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {mensagem && <Aviso tom="erro">{mensagem}</Aviso>}
      <BarraAcao acimaDaNav>
        <Button type="submit" size="lg" variant="accent" loading={pendente}>
          Salvar abastecimento
        </Button>
      </BarraAcao>
    </form>
  );
}
