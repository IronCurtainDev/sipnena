import type { ReactNode } from "react";

export function TrackingMetricTile({
  icon,
  label,
  value,
  sub,
  tone = "text-[var(--nl-text-main)]",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  sub: string;
  tone?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4">
      <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--nl-text-secondary)]">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <p className={`mt-2 text-2xl font-black tabular-nums ${tone}`}>{value}</p>
      <p className="mt-0.5 truncate text-xs text-[var(--nl-text-muted)]">
        {sub}
      </p>
    </div>
  );
}
