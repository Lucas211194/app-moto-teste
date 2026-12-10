import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Logo do Rodagem: o "R" de estrada + o nome em texto.
 * O nome é texto de verdade (não imagem) para trocar de cor no modo escuro.
 */
export function Logo({ tamanho = 36, className }: { tamanho?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/imagens/logo-simbolo.png"
        alt=""
        width={Math.round(tamanho * 0.8)}
        height={tamanho}
        priority
      />
      <span className="text-title font-semibold tracking-tight">Rodagem</span>
    </span>
  );
}

/**
 * Silhueta do veículo para quando ele não tem foto. A imagem é só uma máscara:
 * a cor vem do texto (currentColor), então funciona no modo claro e no escuro.
 */
export function SilhuetaVeiculo({
  tipo,
  className,
}: {
  tipo: "carro" | "moto";
  className?: string;
}) {
  const url = `/imagens/veiculo-${tipo}.webp`;
  return (
    <span
      role="img"
      aria-label={tipo === "carro" ? "Carro sem foto" : "Moto sem foto"}
      className={cn("block aspect-[3/2] bg-current", className)}
      style={{
        maskImage: `url(${url})`,
        WebkitMaskImage: `url(${url})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}

/** Ilustrações do app (boas-vindas e telas vazias). */
export const ILUSTRACOES = {
  abastecer: "/imagens/boas-vindas-abastecer.webp",
  manutencao: "/imagens/boas-vindas-manutencao.webp",
  alertas: "/imagens/boas-vindas-alertas.webp",
} as const;
