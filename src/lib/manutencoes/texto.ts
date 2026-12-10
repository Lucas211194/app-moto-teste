import type { SituacaoItem, StatusItem } from "@/lib/calculos";
import type { Tone } from "@/components/ui";
import { fmtData, fmtKm } from "@/lib/formato";

export const ROTULO_STATUS: Record<StatusItem, { texto: string; tom: Tone }> = {
  vencido: { texto: "Vencido", tom: "danger" },
  "em-breve": { texto: "Em breve", tom: "warning" },
  "em-dia": { texto: "Em dia", tom: "success" },
  "sem-registro": { texto: "Sem registro", tom: "neutral" },
};

/** Frase curta com o próximo vencimento: "Próxima com 15.000 km (faltam 480 km) ou até 10/06/2027". */
export function textoSituacao(s: SituacaoItem): string {
  const partes: string[] = [];
  if (s.proximoKm != null && s.kmRestantes != null) {
    partes.push(
      s.kmRestantes <= 0
        ? `venceu com ${fmtKm(s.proximoKm)} (passou ${fmtKm(-s.kmRestantes)})`
        : `com ${fmtKm(s.proximoKm)} (faltam ${fmtKm(s.kmRestantes)})`,
    );
  }
  if (s.proximaData != null && s.diasRestantes != null) {
    partes.push(
      s.diasRestantes <= 0
        ? `venceu em ${fmtData(s.proximaData)}`
        : `até ${fmtData(s.proximaData)}`,
    );
  }
  if (partes.length === 0) {
    return s.status === "sem-registro"
      ? "Ainda sem registro. Marque quando fizer."
      : "Sem próximo vencimento.";
  }
  const frase = partes.join(" ou ");
  return s.status === "vencido"
    ? frase.charAt(0).toUpperCase() + frase.slice(1)
    : `Próxima ${frase}`;
}
