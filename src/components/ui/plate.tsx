import { cn } from "@/lib/cn";

/** Placa no padrão Mercosul (faixa azul com "BRASIL"). Mostra sem hífen, como na placa real. */
export function Plate({ value, className }: { value: string; className?: string }) {
  const text = value.replace(/[-\s]/g, "").toUpperCase() || "—";
  return (
    <div
      className={cn(
        "inline-grid w-36 overflow-hidden rounded-md border-2 border-[#1a1a1a] bg-white text-center text-[#111] shadow-soft",
        className,
      )}
      aria-label={`Placa ${text}`}
    >
      <span className="bg-[#1f3f9e] text-[0.5625rem] leading-4 font-semibold tracking-[0.25em] text-white">
        BRASIL
      </span>
      <span className="tabular text-[1.5rem] leading-9 font-bold tracking-[0.08em]">{text}</span>
    </div>
  );
}
