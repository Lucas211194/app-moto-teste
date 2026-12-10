import { cn } from "@/lib/cn";

export type Tone = "danger" | "warning" | "success" | "neutral";

const tag: Record<Tone, string> = {
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
  success: "bg-success-soft text-success",
  neutral: "bg-surface-2 text-ink-muted",
};

const bar: Record<Tone, string> = {
  danger: "bg-danger",
  warning: "bg-warning",
  success: "bg-success",
  neutral: "bg-ink-muted/40",
};

/** Forma diferente para cada estado: quem não distingue cores ainda vê a diferença. */
export function IconeTom({ tone, className }: { tone: Tone; className?: string }) {
  const comum = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  return (
    <svg viewBox="0 0 16 16" className={cn("size-3.5 shrink-0", className)} aria-hidden>
      {tone === "success" && <path d="m3.5 8.5 3 3 6-7" {...comum} />}
      {tone === "warning" && (
        <>
          <circle cx="8" cy="8" r="6" {...comum} />
          <path d="M8 4.8V8l2 1.4" {...comum} />
        </>
      )}
      {tone === "danger" && (
        <>
          <path d="M8 2 14.5 13.5h-13Z" {...comum} />
          <path d="M8 6.5v3M8 11.6v.1" {...comum} />
        </>
      )}
      {tone === "neutral" && <circle cx="8" cy="8" r="2.5" fill="currentColor" />}
    </svg>
  );
}

export function StatusTag({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-caption font-semibold whitespace-nowrap",
        tag[tone],
      )}
    >
      <IconeTom tone={tone} />
      {children}
    </span>
  );
}

interface ProgressProps {
  /** De 0 a 1. */
  value: number;
  tone: Tone;
  label: string;
  className?: string;
}

export function Progress({ value, tone, label, className }: ProgressProps) {
  const pct = Math.round(Math.min(Math.max(value, 0), 1) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn("h-2 overflow-hidden rounded-full bg-surface-2", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out-soft",
          bar[tone],
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
