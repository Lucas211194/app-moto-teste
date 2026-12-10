import { cn } from "@/lib/cn";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-card border border-line bg-surface p-4 shadow-soft", className)}
      {...props}
    />
  );
}

interface StatProps {
  label: string;
  value: string;
  detail?: string;
  className?: string;
}

/** Número de destaque com rótulo, para os resumos (média, gasto, km). */
export function Stat({ label, value, detail, className }: StatProps) {
  return (
    <div className={cn("rounded-card bg-surface-2/70 p-4", className)}>
      <p className="text-caption text-ink-muted">{label}</p>
      <p className="mt-1 tabular text-title font-semibold whitespace-nowrap">{value}</p>
      {detail && <p className="mt-0.5 text-caption text-ink-muted">{detail}</p>}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="grid justify-items-center gap-2 rounded-card border border-dashed border-line px-6 py-10 text-center">
      <p className="text-body font-semibold">{title}</p>
      <p className="max-w-72 text-caption text-ink-muted">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-card bg-surface-2", className)} aria-hidden />;
}
