"use client";

import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
import { Aviso, BotaoEnviar } from "@/components/auth/partes";
import { ILUSTRACOES, SilhuetaVeiculo } from "@/components/marca";
import { BarraAcao, Button, Input, Plate, Select } from "@/components/ui";
import { cn } from "@/lib/cn";
import { UFS, type SiglaUF } from "@/lib/localizacao/ufs";
import {
  criarPrimeiroVeiculo,
  salvarPerfil,
  type EstadoEtapa,
} from "@/lib/primeiro-acesso/actions";
import type { TipoVeiculo } from "@/types/dominio";
import { DetectarCidade } from "./detectar-cidade";

interface Props {
  nome: string;
  cidade: string;
  uf: string;
}

interface PropsFluxo extends Props {
  /** Etapa em que o fluxo começa (0 = apresentação). */
  etapaInicial?: 0 | 1 | 2;
}

const TOTAL = 3;

export function FluxoBoasVindas({ etapaInicial = 0, ...inicial }: PropsFluxo) {
  const [etapa, setEtapa] = useState<number>(etapaInicial);
  // Fica aqui (e não na etapa) para não perder o que foi digitado ao voltar.
  const [perfil, setPerfil] = useState<Props>(inicial);

  return (
    <div className="grid gap-6">
      <Progresso etapa={etapa} />
      {etapa === 0 && <Apresentacao aoComecar={() => setEtapa(1)} />}
      {etapa === 1 && (
        <EtapaPerfil perfil={perfil} setPerfil={setPerfil} aoConcluir={() => setEtapa(2)} />
      )}
      {etapa === 2 && <EtapaVeiculo aoVoltar={() => setEtapa(1)} />}
    </div>
  );
}

function Progresso({ etapa }: { etapa: number }) {
  return (
    <div className="grid gap-2" aria-label={`Etapa ${etapa + 1} de ${TOTAL}`}>
      <div className="flex gap-1.5" aria-hidden>
        {Array.from({ length: TOTAL }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-300",
              i <= etapa ? "bg-accent" : "bg-line",
            )}
          />
        ))}
      </div>
      <p className="text-caption text-ink-muted">
        Etapa {etapa + 1} de {TOTAL}
      </p>
    </div>
  );
}

// ─────────────────────────── 0. Apresentação ───────────────────────────
const RECURSOS = [
  {
    imagem: ILUSTRACOES.abastecer,
    titulo: "Abastecimentos",
    texto: "Anote cada tanque e veja o consumo em km/l e quanto gasta por mês.",
  },
  {
    imagem: ILUSTRACOES.manutencao,
    titulo: "Manutenções",
    texto: "Guarde o histórico de trocas, revisões e oficinas.",
  },
  {
    imagem: ILUSTRACOES.alertas,
    titulo: "Alertas",
    texto: "Saiba quando a próxima troca de óleo ou revisão está chegando.",
  },
];

function Apresentacao({ aoComecar }: { aoComecar: () => void }) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-1.5">
        <h1 className="text-display font-semibold tracking-tight">Bem-vindo ao Rodagem</h1>
        <p className="text-body text-ink-muted">Em dois passos seu primeiro veículo fica pronto.</p>
      </div>
      <ul className="grid gap-3">
        {RECURSOS.map((r) => (
          <li
            key={r.titulo}
            className="flex items-center gap-4 rounded-card bg-surface p-3 shadow-soft"
          >
            <Image
              src={r.imagem}
              alt=""
              width={960}
              height={960}
              className="size-20 shrink-0 rounded-control bg-accent-soft object-contain p-1"
            />
            <div className="grid gap-0.5">
              <p className="font-semibold">{r.titulo}</p>
              <p className="text-caption text-ink-muted">{r.texto}</p>
            </div>
          </li>
        ))}
      </ul>
      <Button size="lg" onClick={aoComecar}>
        Começar
      </Button>
    </div>
  );
}

// ─────────────────────────── 1. Perfil e cidade ───────────────────────────
function EtapaPerfil({
  perfil,
  setPerfil,
  aoConcluir,
}: {
  perfil: Props;
  setPerfil: (p: Props) => void;
  aoConcluir: () => void;
}) {
  const [estado, acao] = useActionState<EstadoEtapa, FormData>(salvarPerfil, {});
  const { cidade, uf } = perfil;
  const mudar = (campo: keyof Props) => (e: { target: { value: string } }) =>
    setPerfil({ ...perfil, [campo]: e.target.value });

  useEffect(() => {
    if (estado.ok) aoConcluir();
  }, [estado, aoConcluir]);

  function aoAchar(c: string, u: SiglaUF) {
    setPerfil({ ...perfil, cidade: c, uf: u });
  }

  return (
    <form action={acao} className="grid grid-cols-[minmax(0,1fr)] gap-5" noValidate>
      <div className="grid gap-1.5">
        <h1 className="text-display font-semibold tracking-tight">Sobre você</h1>
        <p className="text-body text-ink-muted">
          A cidade ajuda a comparar preços de combustível no futuro.
        </p>
      </div>

      <Input
        label="Como podemos te chamar?"
        name="nome"
        autoComplete="given-name"
        value={perfil.nome}
        onChange={mudar("nome")}
        maxLength={80}
        required
        error={estado.erros?.nome}
      />

      <fieldset className="grid gap-4 rounded-card border border-line bg-surface p-4">
        <legend className="px-1 text-caption font-medium text-ink-muted">
          Sua cidade (opcional)
        </legend>
        <DetectarCidade aoAchar={aoAchar} />
        <div className="grid grid-cols-[6.5rem_1fr] gap-3">
          <Select
            label="Estado"
            name="uf"
            value={uf}
            onChange={mudar("uf")}
            error={estado.erros?.uf}
          >
            <option value="">UF</option>
            {UFS.map((u) => (
              <option key={u.sigla} value={u.sigla}>
                {u.sigla}
              </option>
            ))}
          </Select>
          <Input
            label="Cidade"
            name="cidade"
            autoComplete="address-level2"
            value={cidade}
            onChange={mudar("cidade")}
            maxLength={80}
            error={estado.erros?.cidade}
          />
        </div>
      </fieldset>

      {estado.mensagem && <Aviso tom="erro">{estado.mensagem}</Aviso>}
      <BarraAcao>
        <BotaoEnviar>Continuar</BotaoEnviar>
      </BarraAcao>
    </form>
  );
}

// ─────────────────────────── 2. Primeiro veículo ───────────────────────────
const TIPOS: { valor: TipoVeiculo; rotulo: string }[] = [
  { valor: "moto", rotulo: "Moto" },
  { valor: "carro", rotulo: "Carro" },
  { valor: "outro", rotulo: "Outro" },
];

const EXEMPLO_NOME: Record<TipoVeiculo, string> = {
  moto: "Ex.: Classic 350 preta",
  carro: "Ex.: Onix prata",
  outro: "Ex.: Caminhonete do sítio",
};

function EtapaVeiculo({ aoVoltar }: { aoVoltar: () => void }) {
  const [estado, acao] = useActionState<EstadoEtapa, FormData>(criarPrimeiroVeiculo, {});
  const [tipo, setTipo] = useState<TipoVeiculo>("moto");
  const [placa, setPlaca] = useState("");

  return (
    <form action={acao} className="grid grid-cols-[minmax(0,1fr)] gap-5" noValidate>
      <div className="grid gap-1.5">
        <h1 className="text-display font-semibold tracking-tight">Seu primeiro veículo</h1>
        <p className="text-body text-ink-muted">Depois você pode cadastrar outros.</p>
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-1.5 text-caption font-medium text-ink-muted">Tipo</legend>
        <div className="grid grid-cols-3 gap-2.5">
          {TIPOS.map((t) => (
            <label
              key={t.valor}
              className={cn(
                "grid cursor-pointer place-items-center gap-2 rounded-card border bg-surface px-2 pt-4 pb-3 transition-[border-color,box-shadow]",
                "has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-accent/15",
                tipo === t.valor ? "border-accent shadow-soft" : "border-line",
              )}
            >
              <input
                type="radio"
                name="tipo"
                value={t.valor}
                checked={tipo === t.valor}
                onChange={() => setTipo(t.valor)}
                className="sr-only"
              />
              {t.valor === "outro" ? (
                <IconeOutro className={tipo === t.valor ? "text-accent" : "text-ink-muted"} />
              ) : (
                <SilhuetaVeiculo
                  tipo={t.valor}
                  className={cn("h-10 w-full", tipo === t.valor ? "text-accent" : "text-ink-muted")}
                />
              )}
              <span
                className={cn(
                  "text-caption font-semibold",
                  tipo === t.valor ? "text-ink" : "text-ink-muted",
                )}
              >
                {t.rotulo}
              </span>
            </label>
          ))}
        </div>
        {estado.erros?.tipo && (
          <p role="alert" className="text-caption text-danger">
            {estado.erros.tipo}
          </p>
        )}
      </fieldset>

      <Input
        label="Nome do veículo"
        name="nome"
        placeholder={EXEMPLO_NOME[tipo]}
        maxLength={80}
        required
        error={estado.erros?.nome}
      />

      <div className="grid gap-3">
        <Input
          label="Placa (opcional)"
          name="placa"
          autoCapitalize="characters"
          autoComplete="off"
          maxLength={8}
          value={placa}
          onChange={(e) => setPlaca(e.target.value)}
          hint="Antiga ou Mercosul. Fica só na sua conta."
          error={estado.erros?.placa}
        />
        {placa.replace(/[\s-]/g, "").length === 7 && (
          <Plate value={placa} className="justify-self-start" />
        )}
      </div>

      <Input
        label="Quilometragem atual"
        name="km"
        inputMode="numeric"
        autoComplete="off"
        placeholder="0"
        suffix="km"
        required
        hint="O número que aparece no painel hoje."
        error={estado.erros?.km}
      />

      <Input
        label="Capacidade do tanque (opcional)"
        name="capacidadeTanque"
        inputMode="decimal"
        autoComplete="off"
        placeholder={tipo === "carro" ? "Ex.: 44" : "Ex.: 13"}
        suffix="litros"
        hint="Com ela, o app estima quantos km ainda dá para rodar."
        error={estado.erros?.capacidadeTanque}
      />

      <p className="text-caption text-ink-muted">
        Vamos criar um plano de manutenção básico para este tipo de veículo. Os intervalos são uma
        estimativa e não substituem o manual do fabricante: você ajusta tudo depois.
      </p>

      {estado.mensagem && <Aviso tom="erro">{estado.mensagem}</Aviso>}
      <BarraAcao>
        <BotaoEnviar>Concluir</BotaoEnviar>
        <Button type="button" variant="ghost" size="lg" onClick={aoVoltar}>
          Voltar
        </Button>
      </BarraAcao>
    </form>
  );
}

function IconeOutro({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" className={cn("h-10 w-full", className)} fill="none" aria-hidden>
      <path
        d="M4 22V10a2 2 0 0 1 2-2h22v14M28 12h8l6 6v4h-2M4 22h3m10 0h14"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="23" r="4" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="36" cy="23" r="4" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}
