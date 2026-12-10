"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import type { SiglaUF } from "@/lib/localizacao/ufs";
import { Aviso } from "@/components/auth/partes";

type Estado =
  | { tipo: "parado" }
  | { tipo: "buscando" }
  | { tipo: "achou"; cidade: string; uf: SiglaUF }
  | { tipo: "erro"; mensagem: string };

const ERROS_GPS: Record<number, string> = {
  1: "Você não liberou a localização. Tudo bem: escolha o estado e digite a cidade abaixo. Se mudar de ideia, libere nas configurações do navegador.",
  2: "O aparelho não conseguiu achar sua posição agora. Escolha o estado e digite a cidade abaixo.",
  3: "Demorou demais para achar sua posição. Tente de novo ou digite a cidade abaixo.",
};

/**
 * Botão "Detectar minha cidade". Só pede permissão quando a pessoa toca nele.
 * As coordenadas vão direto para /api/localizacao e não ficam guardadas aqui:
 * o componente só recebe de volta cidade e UF.
 */
export function DetectarCidade({ aoAchar }: { aoAchar: (cidade: string, uf: SiglaUF) => void }) {
  const [estado, setEstado] = useState<Estado>({ tipo: "parado" });

  function detectar() {
    if (!("geolocation" in navigator)) {
      setEstado({
        tipo: "erro",
        mensagem: "Este navegador não oferece localização. Digite a cidade abaixo.",
      });
      return;
    }
    setEstado({ tipo: "buscando" });
    navigator.geolocation.getCurrentPosition(
      async (posicao) => {
        try {
          const resposta = await fetch("/api/localizacao", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lat: posicao.coords.latitude, lon: posicao.coords.longitude }),
          });
          const json: unknown = await resposta.json().catch(() => null);
          if (
            !resposta.ok ||
            !json ||
            typeof json !== "object" ||
            !("cidade" in json) ||
            !("uf" in json)
          ) {
            const msg =
              json && typeof json === "object" && "erro" in json ? String(json.erro) : null;
            setEstado({
              tipo: "erro",
              mensagem: msg ?? "Não foi possível descobrir a cidade. Digite abaixo.",
            });
            return;
          }
          const { cidade, uf } = json as { cidade: string; uf: SiglaUF };
          setEstado({ tipo: "achou", cidade, uf });
          aoAchar(cidade, uf);
        } catch {
          setEstado({ tipo: "erro", mensagem: "Sem conexão agora. Digite a cidade abaixo." });
        }
      },
      (erro) => setEstado({ tipo: "erro", mensagem: ERROS_GPS[erro.code] ?? ERROS_GPS[2] }),
      // Precisão baixa basta para a cidade e gasta menos bateria.
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
    );
  }

  return (
    <div className="grid gap-3">
      <Button
        type="button"
        variant="secondary"
        size="lg"
        loading={estado.tipo === "buscando"}
        onClick={detectar}
      >
        <IconePino />
        {estado.tipo === "buscando" ? "Procurando sua cidade…" : "Detectar minha cidade"}
      </Button>
      {estado.tipo === "achou" && (
        <Aviso tom="sucesso">
          Encontramos{" "}
          <strong>
            {estado.cidade}, {estado.uf}
          </strong>
          . Confira abaixo e ajuste se precisar.
        </Aviso>
      )}
      {estado.tipo === "erro" && <Aviso tom="info">{estado.mensagem}</Aviso>}
      <p className="text-caption text-ink-muted">
        Guardamos só a cidade e o estado. Sua localização exata não é salva.
      </p>
    </div>
  );
}

function IconePino() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" strokeLinejoin="round" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}
