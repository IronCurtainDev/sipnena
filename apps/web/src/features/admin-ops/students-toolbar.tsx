import { RotateCcw, Search, X } from "lucide-react";
import type { Grade, Medium } from "@/data/courses";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { AdminStudentsCopy } from "./students-strings";

export type StudentRiskFilter = "all" | "on-track" | "at-risk";

const GRADES: Grade[] = [6, 7, 8, 9, 10, 11];
const MEDIUMS: Medium[] = ["si", "ta", "en"];

export function StudentsToolbar({
  copy,
  lang,
  search,
  grade,
  medium,
  risk,
  onSearch,
  onGrade,
  onMedium,
  onRisk,
  onReset,
}: {
  copy: AdminStudentsCopy;
  lang: AppLanguage;
  search: string;
  grade: string;
  medium: string;
  risk: StudentRiskFilter;
  onSearch: (value: string) => void;
  onGrade: (value: string) => void;
  onMedium: (value: string) => void;
  onRisk: (value: StudentRiskFilter) => void;
  onReset: () => void;
}) {
  const changed =
    search.trim().length > 0 ||
    grade !== "all" ||
    medium !== "all" ||
    risk !== "all";
  const selectClass =
    "min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2.5 text-sm font-semibold text-[var(--sn-text-secondary)] outline-none focus-visible:border-[var(--sn-primary)]";
  return (
    <div className="grid gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-3">
      <label className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--sn-text-muted)]" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={copy.searchPlaceholder}
          aria-label={copy.searchPlaceholder}
          className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] bg-transparent pl-9 pr-9 text-sm outline-none focus-visible:border-[var(--sn-primary)]"
        />
        {search ? (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label={copy.clearSearch}
            className="absolute right-2 grid h-8 w-8 place-items-center rounded-lg text-[var(--sn-text-muted)] hover:bg-[var(--sn-cream)]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={grade}
          onChange={(event) => onGrade(event.target.value)}
          aria-label={copy.allGrades}
          className={selectClass}
        >
          <option value="all">{copy.allGrades}</option>
          {GRADES.map((item) => (
            <option key={item} value={item}>
              {formatGrade(lang, item)}
            </option>
          ))}
        </select>
        <select
          value={medium}
          onChange={(event) => onMedium(event.target.value)}
          aria-label={copy.allMediums}
          className={selectClass}
        >
          <option value="all">{copy.allMediums}</option>
          {MEDIUMS.map((item) => (
            <option key={item} value={item}>
              {formatMedium(lang, item)}
            </option>
          ))}
        </select>
        <div
          role="group"
          aria-label={copy.colStatus}
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              ["all", copy.allBtn],
              ["on-track", copy.onTrackBtn],
              ["at-risk", copy.atRiskBtn],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => onRisk(value)}
              aria-pressed={risk === value}
              className={`min-h-10 rounded-xl px-3 text-sm font-bold transition ${
                risk === value
                  ? "bg-[var(--sn-primary)] text-white"
                  : "border border-[var(--sn-border)] text-[var(--sn-text-secondary)] hover:bg-[var(--sn-cream)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {changed ? (
          <button
            type="button"
            onClick={onReset}
            className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-sm font-bold text-[var(--sn-text-secondary)] hover:bg-[var(--sn-cream)]"
          >
            <RotateCcw className="h-4 w-4" />
            {copy.clearFiltersBtn}
          </button>
        ) : null}
      </div>
    </div>
  );
}
