"use client";

import { useState } from "react";
import { Aviso } from "@/components/auth/partes";
import { Button, Card, Input, Stat } from "@/components/ui";
import { lerNumero } from "@/lib/abastecimentos/campos";
import { cn } from "@/lib/cn";
import { fmtKm, fmtLitros, fmtReais } from "@/lib/formato";
import { montarTrechos, planejarViagem } from "@/lib/viagem/planejar";
import type { TipoVeiculo } from "@/types/dominio";

interface Props {
  veiculo: { nome: string; tipo: TipoVeiculo };
  /** Média medida pelos abastecimentos (km/l), se houver. */
  consumo: number | null;
  capacidade: number | null;
  /** Último preço por litro pago. */
  preco: number | null;
  /** Litros estimados no tanque agora (autonomia), se houver. */
  litrosAgora: number | null;
}

const MAX_PARADAS = 4;
const RESERVA = 0.15;
const dec = (v: number | null, casas: number) =>
  v == null ? "" : v.toFixed(casas).replace(".", ",");

function fmtTempo(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h} h ${String(m).padStart(2, "0")}` : `${m} min`;
}

/** Campo de texto de um lugar, com botão de remover para as paradas. */
function CampoLugar(props: {
  rotulo: string;
  valor: string;
  onMudar: (v: string) => void;
  onRemover?: () => void;
  erro?: string;
  placeholder: string;
}) {
  return (
    <div className="flex items-end gap-2">
      <div className="min-w-0 flex-1">
        <Input
          label={props.rotulo}
          value={props.valor}
          maxLength={120}
          autoComplete="off"
          placeholder={props.placeholder}
          onChange={(e) => props.onMudar(e.target.value)}
          error={props.erro}
        />
      </div>
      {props.onRemover && (
        <Button
          type="button"
          variant="secondary"
          size="icon"
          onClick={props.onRemover}
          aria-label={`Remover ${props.rotulo.toLowerCase()}`}
          className={props.erro ? "mb-7" : undefined}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </Button>
      )}
    </div>
  );
}

export function FormViagem({ veiculo, consumo, capacidade, preco, litrosAgora }: Props) {
  const [origem, setOrigem] = useState("");
  const [destino, setDestino] = useState("");
  const [paradas, setParadas] = useState<string[]>([]);
  const [idaEVolta, setIdaEVolta] = useState(false);
  const [kml, setKml] = useState(dec(consumo, 1));
  const [tanque, setTanque] = useState(dec(capacidade, 1));
  const [precoTxt, setPrecoTxt] = useState(dec(preco, 2));
  const [cheio, setCheio] = useState(true);

  // Rota: km de cada trecho (da API ou digitados) e nomes para mostrar.
  const [kms, setKms] = useState<string[] | null>(null);
  const [tempos, setTempos] = useState<number[] | null>(null);
  const [rotulos, setRotulos] = useState<string[] | null>(null);
  const [manual, setManual] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erroLugar, setErroLugar] = useState<{ indice: number; texto: string } | null>(null);

  const locais = [origem, ...paradas, destino];
  const nomes = locais.map(
    (l, i) => l.trim() || (i === 0 ? "Saída" : i === locais.length - 1 ? "Destino" : `Parada ${i}`),
  );

  /** Qualquer mudança no caminho invalida a rota calculada. */
  function mudouCaminho() {
    setKms(null);
    setTempos(null);
    setRotulos(null);
    setManual(false);
    setErroLugar(null);
    setMensagem(null);
  }

  function editarLugar(indice: number, valor: string) {
    if (indice === 0) setOrigem(valor);
    else if (indice === locais.length - 1) setDestino(valor);
    else setParadas((p) => p.map((x, i) => (i === indice - 1 ? valor : x)));
    mudouCaminho();
  }

  async function calcular() {
    setMensagem(null);
    setErroLugar(null);
    if (!origem.trim() || !destino.trim()) {
      setMensagem("Preencha de onde sai e para onde vai.");
      return;
    }
    if (locais.some((l) => l.trim().length < 2)) {
      setMensagem("Preencha ou remova as paradas vazias.");
      return;
    }
    setBuscando(true);
    try {
      const resposta = await fetch("/api/rota", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locais: locais.map((l) => l.trim()) }),
      });
      const json = await resposta.json().catch(() => ({}));
      if (!resposta.ok) {
        if (typeof json.indice === "number")
          setErroLugar({ indice: json.indice, texto: json.erro });
        else setMensagem(json.erro ?? "Não foi possível calcular agora.");
        return;
      }
      setRotulos(json.rotulos);
      setTempos(json.trechos.map((t: { minutos: number }) => t.minutos));
      setKms(json.trechos.map((t: { km: number }) => String(Math.round(t.km))));
      setManual(false);
    } catch {
      setMensagem(
        navigator.onLine
          ? "O serviço de rotas não respondeu. Tente de novo ou digite os km à mão."
          : "Sem internet agora. Digite os km de cada trecho à mão.",
      );
    } finally {
      setBuscando(false);
    }
  }

  function digitarAMao() {
    setManual(true);
    setTempos(null);
    setRotulos(null);
    setKms((k) => k ?? locais.slice(1).map(() => ""));
  }

  const kmsNumeros = kms?.map((k) => lerNumero(k.replace(/\./g, "")));
  const kmsValidos = kmsNumeros?.every((k) => k != null && k >= 0)
    ? (kmsNumeros as number[])
    : null;
  const kmlN = lerNumero(kml);
  const capN = lerNumero(tanque);
  const precoN = lerNumero(precoTxt);
  const nomesRota = rotulos ?? nomes;

  const plano =
    kmsValidos && kmlN && capN
      ? planejarViagem({
          trechos: montarTrechos(nomesRota, kmsValidos, idaEVolta),
          consumoKml: kmlN,
          capacidadeL: capN,
          precoLitro: precoN,
          reserva: RESERVA,
          litrosSaida: cheio || litrosAgora == null ? capN : litrosAgora,
        })
      : null;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="grid gap-1.5">
        <h1 className="text-display font-semibold tracking-tight">Viagem</h1>
        <p className="text-body text-ink-muted">
          Quanto combustível, quantos tanques e onde abastecer · {veiculo.nome}
        </p>
      </div>

      <Card className="grid gap-4">
        <h2 className="text-body font-semibold">Caminho</h2>
        <CampoLugar
          rotulo="Saída"
          placeholder="Ex.: Araras SP"
          valor={origem}
          onMudar={(v) => editarLugar(0, v)}
          erro={erroLugar?.indice === 0 ? erroLugar.texto : undefined}
        />
        {paradas.map((p, i) => (
          <CampoLugar
            key={i}
            rotulo={`Parada ${i + 1}`}
            placeholder="Ex.: Ribeirão Preto SP"
            valor={p}
            onMudar={(v) => editarLugar(i + 1, v)}
            onRemover={() => {
              setParadas((lista) => lista.filter((_, j) => j !== i));
              mudouCaminho();
            }}
            erro={erroLugar?.indice === i + 1 ? erroLugar.texto : undefined}
          />
        ))}
        <CampoLugar
          rotulo="Destino"
          placeholder="Ex.: Poços de Caldas MG"
          valor={destino}
          onMudar={(v) => editarLugar(locais.length - 1, v)}
          erro={erroLugar?.indice === locais.length - 1 ? erroLugar.texto : undefined}
        />
        <Button
          type="button"
          variant="secondary"
          disabled={paradas.length >= MAX_PARADAS}
          onClick={() => {
            setParadas((p) => [...p, ""]);
            mudouCaminho();
          }}
        >
          {paradas.length >= MAX_PARADAS ? "Máximo de 4 paradas" : "+ Adicionar parada"}
        </Button>

        <label className="flex min-h-[var(--alvo-min)] items-center justify-between gap-4">
          <span className="grid gap-0.5">
            <span className="font-semibold">Ida e volta</span>
            <span className="text-caption text-ink-muted">Volta pelo mesmo caminho.</span>
          </span>
          <input
            type="checkbox"
            checked={idaEVolta}
            onChange={(e) => setIdaEVolta(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-accent peer-focus-visible:ring-4 peer-focus-visible:ring-accent/20 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
          />
        </label>
      </Card>

      <Card className="grid gap-4">
        <h2 className="text-body font-semibold">
          {veiculo.tipo === "moto"
            ? "Sua moto"
            : veiculo.tipo === "carro"
              ? "Seu carro"
              : "Seu veículo"}
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3">
          <Input
            label="Consumo médio"
            inputMode="decimal"
            suffix="km/l"
            value={kml}
            onChange={(e) => setKml(e.target.value)}
            hint={consumo ? "Pela sua média" : "Ainda sem média: informe"}
            className="tabular"
          />
          <Input
            label="Tanque"
            inputMode="decimal"
            suffix="L"
            value={tanque}
            onChange={(e) => setTanque(e.target.value)}
            hint={capacidade ? "Cadastrado" : "Capacidade em litros"}
            className="tabular"
          />
          <Input
            label="Preço do litro"
            inputMode="decimal"
            suffix="R$"
            value={precoTxt}
            onChange={(e) => setPrecoTxt(e.target.value)}
            hint={preco ? "Último que você pagou" : "Opcional"}
            className="tabular"
          />
        </div>
        {litrosAgora != null && (
          <label className="flex min-h-[var(--alvo-min)] items-center justify-between gap-4">
            <span className="grid gap-0.5">
              <span className="font-semibold">Sair de tanque cheio</span>
              <span className="text-caption text-ink-muted">
                Desligado, usa o que tem agora (≈ {fmtLitros(litrosAgora)}).
              </span>
            </span>
            <input
              type="checkbox"
              checked={cheio}
              onChange={(e) => setCheio(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-accent peer-focus-visible:ring-4 peer-focus-visible:ring-accent/20 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
            />
          </label>
        )}
      </Card>

      {mensagem && <Aviso tom="erro">{mensagem}</Aviso>}

      <div className="grid gap-2">
        <Button type="button" variant="accent" size="lg" loading={buscando} onClick={calcular}>
          Calcular viagem
        </Button>
        <p className="text-center text-caption text-ink-muted">
          Os lugares vão para o OpenStreetMap só para medir o caminho. Nada é guardado.
        </p>
        {buscando && (
          <p className="text-center text-caption text-ink-muted" role="status">
            Procurando o caminho… pode levar alguns segundos.
          </p>
        )}
        {!manual && !buscando && (
          <button
            type="button"
            onClick={digitarAMao}
            className="min-h-[var(--alvo-min)] text-caption font-semibold text-accent underline-offset-4 hover:underline"
          >
            Prefiro digitar os km de cada trecho
          </button>
        )}
      </div>

      {kms && (
        <section className="grid gap-2" aria-labelledby="titulo-trechos">
          <h2 id="titulo-trechos" className="text-body font-semibold">
            Trechos{" "}
            {idaEVolta && <span className="font-normal text-ink-muted">(ida; a volta repete)</span>}
          </h2>
          <ol className="grid divide-y divide-line rounded-card bg-surface px-4 shadow-soft">
            {kms.map((k, i) => (
              <li key={i} className="grid gap-2 py-3">
                <span className="font-medium break-words">
                  {nomesRota[i]} → {nomesRota[i + 1]}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-36">
                    <Input
                      label={`Km do trecho ${i + 1}`}
                      inputMode="numeric"
                      suffix="km"
                      value={k}
                      onChange={(e) =>
                        setKms((l) => l!.map((x, j) => (j === i ? e.target.value : x)))
                      }
                      className="tabular"
                    />
                  </div>
                  {tempos && (
                    <span className="text-caption text-ink-muted">
                      ≈ {fmtTempo(tempos[i])} de carro
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
          {rotulos && (
            <p className="text-caption text-ink-muted">
              Distâncias de carro pelo OpenStreetMap. Pode ajustar os km se for por outro caminho.
            </p>
          )}
        </section>
      )}

      {kms && !plano && (
        <Aviso tom="info">
          {!kmlN || !capN
            ? "Informe o consumo médio e o tamanho do tanque para calcular."
            : "Preencha os km de todos os trechos."}
        </Aviso>
      )}

      {plano && (
        <Card className="grid gap-5" aria-live="polite">
          <h2 className="text-title font-semibold">Resumo da viagem</h2>
          <div className="grid grid-cols-2 gap-3">
            <Stat
              label={idaEVolta ? "Distância (ida e volta)" : "Distância"}
              value={fmtKm(plano.kmTotal)}
            />
            <Stat label="Combustível" value={fmtLitros(plano.litros)} />
            <Stat
              label="Tanques cheios"
              value={plano.tanques.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
              detail={`1 tanque ≈ ${fmtKm(plano.kmPorTanque)}`}
            />
            <Stat
              label="Custo estimado"
              value={plano.custo != null ? fmtReais(plano.custo) : "—"}
              detail={plano.custo == null ? "Informe o preço" : undefined}
            />
          </div>

          <div className="grid gap-2">
            <h3 className="font-semibold">Onde abastecer</h3>
            {plano.abastecer.length === 0 ? (
              <p className="text-body">
                Não precisa abastecer no caminho: você chega com cerca de{" "}
                {fmtLitros(plano.litrosChegada)} no tanque.
              </p>
            ) : (
              <ol className="grid gap-2">
                {plano.abastecer.map((p, i) => (
                  <li
                    key={i}
                    className={cn(
                      "grid gap-0.5 rounded-control border border-line bg-surface-2 px-3.5 py-2.5",
                    )}
                  >
                    <span className="font-semibold break-words">
                      {i + 1}. {p.onde}
                    </span>
                    <span className="text-caption text-ink-muted">
                      {p.kmNoTrecho != null
                        ? `Por volta do km ${p.kmNoTrecho} desse trecho (${fmtKm(p.km)} desde a saída)`
                        : `Com ${fmtKm(p.km)} rodados`}{" "}
                      · ≈ {fmtLitros(p.litros)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <p className="text-caption text-ink-muted">
            Estimativa com {Math.round(RESERVA * 100)}% do tanque sempre de reserva. Vento, carga,
            serra e velocidade mudam o consumo: abasteça antes se aparecer um posto.
          </p>
        </Card>
      )}
    </div>
  );
}
