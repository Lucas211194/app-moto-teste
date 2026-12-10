"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Aviso } from "@/components/auth/partes";
import { BarraAcao, Button, Input, StatusTag, Textarea, type Tone } from "@/components/ui";
import { lerNumero } from "@/lib/abastecimentos/campos";
import { cn } from "@/lib/cn";
import { fmtKm } from "@/lib/formato";
import { registrarManutencao } from "@/lib/manutencoes/actions";
import type { EntradaManutencao } from "@/lib/manutencoes/validacao";

interface Props {
  veiculo: { id: string; nome: string; kmAtual: number | null };
  /** Itens do plano, do mais urgente para o menos urgente. */
  itens: { id: string; nome: string; status: string; tom: Tone }[];
  oficinas: string[];
  hoje: string;
}

export function FormManutencao({ veiculo, itens, oficinas, hoje }: Props) {
  const router = useRouter();
  const listaOficinas = useId();
  const [pendente, iniciar] = useTransition();
  const [data, setData] = useState(hoje);
  const [km, setKm] = useState("");
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [oficina, setOficina] = useState("");
  const [erros, setErros] = useState<Partial<Record<string, string>>>({});
  const [mensagem, setMensagem] = useState<string | null>(null);

  const kmNumero = km.trim() === "" ? null : lerNumero(km.replace(/\./g, ""));
  const kmMenor = kmNumero != null && veiculo.kmAtual != null && kmNumero < veiculo.kmAtual;

  function alternar(id: string) {
    setMarcados((atual) => {
      const novo = new Set(atual);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErros({});
    setMensagem(null);
    if (km.trim() !== "" && kmNumero == null) return setErros({ km: "Use só números." });
    const valorNumero = valor.trim() === "" ? null : lerNumero(valor);
    if (valor.trim() !== "" && valorNumero == null) return setErros({ valor: "Valor inválido." });

    const entrada: EntradaManutencao = {
      id: crypto.randomUUID(),
      veiculoId: veiculo.id,
      data,
      km: kmNumero,
      itens: [...marcados],
      descricao,
      valor: valorNumero,
      oficina,
    };
    iniciar(async () => {
      try {
        const r = await registrarManutencao(entrada);
        if (r.ok) {
          router.push("/manutencao?salvo=1");
          router.refresh();
          return;
        }
        if (r.erros) setErros(r.erros);
        if (r.mensagem) setMensagem(r.mensagem);
      } catch {
        setMensagem(
          navigator.onLine
            ? "Não foi possível salvar agora. Tente de novo em instantes."
            : "Sem internet agora. A manutenção precisa de conexão para ser salva.",
        );
      }
    });
  }

  return (
    <form onSubmit={salvar} className="grid grid-cols-[minmax(0,1fr)] gap-5" noValidate>
      <div className="grid gap-1.5">
        <h1 className="text-display font-semibold tracking-tight">Manutenção</h1>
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
          hint="Ajuda a calcular a próxima troca."
          error={erros.km}
        />
      </div>
      {kmMenor && (
        <Aviso tom="info">
          Esse km é menor que a última leitura ({fmtKm(veiculo.kmAtual!)}). Se for uma manutenção
          antiga, tudo bem.
        </Aviso>
      )}

      <fieldset className="grid gap-2" aria-describedby={erros.itens ? "erro-itens" : undefined}>
        <legend className="mb-2 text-body font-semibold">O que foi feito?</legend>
        {itens.length > 0 && (
          <ul className="grid divide-y divide-line rounded-card border border-line bg-surface">
            {itens.map((item) => {
              const marcado = marcados.has(item.id);
              return (
                <li key={item.id}>
                  <label
                    className={cn(
                      "flex min-h-[var(--alvo-min)] cursor-pointer items-center gap-3 px-4 py-3 transition-colors",
                      marcado && "bg-accent-soft/50",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={marcado}
                      onChange={() => alternar(item.id)}
                      className="size-6 shrink-0 accent-[var(--accent)]"
                    />
                    <span className="grid min-w-0 flex-1 gap-1">
                      <span className="font-medium break-words">{item.nome}</span>
                      <span>
                        <StatusTag tone={item.tom}>{item.status}</StatusTag>
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
        {erros.itens && (
          <p id="erro-itens" role="alert" className="text-caption text-danger">
            {erros.itens}
          </p>
        )}
      </fieldset>

      <Textarea
        label={itens.length > 0 ? "Outros serviços ou peças (opcional)" : "O que foi feito?"}
        name="descricao"
        maxLength={500}
        placeholder="Ex.: troca do pneu traseiro, regulagem do farol"
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
        error={erros.descricao}
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-3">
        <Input
          label="Valor total (opcional)"
          name="valor"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          suffix="R$"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          error={erros.valor}
          className="tabular"
        />
        <div className="grid gap-1.5">
          <Input
            label="Oficina (opcional)"
            name="oficina"
            list={listaOficinas}
            autoComplete="off"
            maxLength={80}
            placeholder={oficinas[0] ? `Ex.: ${oficinas[0]}` : "Ex.: Concessionária"}
            value={oficina}
            onChange={(e) => setOficina(e.target.value)}
            error={erros.oficina}
          />
          <datalist id={listaOficinas}>
            {oficinas.map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>
        </div>
      </div>

      {mensagem && <Aviso tom="erro">{mensagem}</Aviso>}
      <BarraAcao acimaDaNav>
        <Button type="submit" size="lg" variant="accent" loading={pendente}>
          Salvar manutenção
        </Button>
      </BarraAcao>
    </form>
  );
}
