import type { AdminTeacherStatus } from "@repo/contracts";
import { RotateCcw, Search, X } from "lucide-react";
import type { AdminTeachersCopy } from "./teachers-strings";

export type TeacherFilter = "all" | AdminTeacherStatus;

const FILTERS: TeacherFilter[] = ["all", "active", "disabled"];

export function TeachersToolbar({
  copy,
  search,
  filter,
  onSearch,
  onFilter,
  onReset,
}: {
  copy: AdminTeachersCopy;
  search: string;
  filter: TeacherFilter;
  onSearch: (value: string) => void;
  onFilter: (value: TeacherFilter) => void;
  onReset: () => void;
}) {
  const changed = search.trim().length > 0 || filter !== "all";
  const label = (value: TeacherFilter) =>
    value === "all"
      ? copy.allBtn
      : value === "active"
        ? copy.statusActive
        : copy.statusDisabled;
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-3 sm:flex-row sm:items-center">
      <label className="relative flex min-w-0 flex-1 items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--nl-text-muted)]" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={copy.searchPlaceholder}
          aria-label={copy.searchPlaceholder}
          className="min-h-11 w-full rounded-xl border border-[var(--nl-border)] bg-transparent pl-9 pr-9 text-sm outline-none focus-visible:border-[var(--nl-primary)]"
        />
        {search ? (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label={copy.clearSearch}
            className="absolute right-2 grid h-8 w-8 place-items-center rounded-lg text-[var(--nl-text-muted)] hover:bg-[var(--nl-cream)]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </label>
      <div
        role="group"
        aria-label={copy.colStatus}
        className="flex flex-wrap items-center gap-1.5"
      >
        {FILTERS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onFilter(value)}
            aria-pressed={filter === value}
            className={`min-h-10 rounded-xl px-3 text-sm font-bold transition ${
              filter === value
                ? "bg-[var(--nl-primary)] text-white"
                : "border border-[var(--nl-border)] text-[var(--nl-text-secondary)] hover:bg-[var(--nl-cream)]"
            }`}
          >
            {label(value)}
          </button>
        ))}
        {changed ? (
          <button
            type="button"
            onClick={onReset}
            className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-sm font-bold text-[var(--nl-text-secondary)] hover:bg-[var(--nl-cream)]"
          >
            <RotateCcw className="h-4 w-4" />
            {copy.clearFiltersBtn}
          </button>
        ) : null}
      </div>
    </div>
  );
}
