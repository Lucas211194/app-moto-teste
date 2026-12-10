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

export function StatusTag({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-caption font-semibold whitespace-nowrap",
        tag[tone],
      )}
    >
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
