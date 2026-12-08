import type { LucideIcon } from "lucide-react";

export function AdminStatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4">
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-black leading-none text-[var(--nl-text-main)]">
          {value}
        </p>
        <p className="mt-1 text-xs font-semibold leading-snug text-[var(--nl-text-muted)]">
          {label}
        </p>
      </div>
    </div>
  );
}
