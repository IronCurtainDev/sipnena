import { AIYO_GRADES, AIYO_SUBJECTS, type AiyoGrade } from "@repo/contracts";
import { Search, X } from "lucide-react";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";
import type { AiyoSubject } from "./types";

export type QuizStatusFilter = "all" | "ready" | "draft";

type QuizFilterBarProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  counts: { all: number; ready: number; draft: number };
  statusFilter: QuizStatusFilter;
  gradeFilter: "all" | AiyoGrade;
  subjectFilter: "all" | AiyoSubject;
  search: string;
  onStatusFilter: (value: QuizStatusFilter) => void;
  onGradeFilter: (value: "all" | AiyoGrade) => void;
  onSubjectFilter: (value: "all" | AiyoSubject) => void;
  onSearch: (value: string) => void;
};

export function AiyoQuizFilterBar({
  copy,
  studio,
  counts,
  statusFilter,
  gradeFilter,
  subjectFilter,
  search,
  onStatusFilter,
  onGradeFilter,
  onSubjectFilter,
  onSearch,
}: QuizFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--as-line)] bg-white p-3">
      <div
        role="group"
        aria-label={studio.quizStatus}
        className="inline-flex flex-wrap gap-1 rounded-xl bg-[var(--as-stage)] p-1"
      >
        {(
          [
            ["all", `${studio.filterAll} (${counts.all})`],
            ["ready", `${studio.statusReady} (${counts.ready})`],
            ["draft", `${studio.statusDraft} (${counts.draft})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={statusFilter === key}
            data-testid={`aiyoquiz-filter-${key}`}
            onClick={() => onStatusFilter(key)}
            className={`min-h-10 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
              statusFilter === key
                ? "bg-white text-[var(--as-ink)] shadow-xs"
                : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
        <label className="relative min-w-[14rem] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--as-muted)]"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder={studio.searchPlaceholder}
            aria-label={studio.searchPlaceholder}
            data-testid="aiyoquiz-search"
            className="min-h-10 w-full rounded-xl border border-[var(--as-line)] bg-white pl-9 pr-8 text-sm outline-none focus:border-[var(--as-pink)]"
          />
          {search ? (
            <button
              type="button"
              aria-label={studio.clearFilters}
              onClick={() => onSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--as-muted)] hover:text-[var(--as-ink)]"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
        </label>

        <select
          aria-label={copy.grade}
          value={gradeFilter}
          onChange={(event) => {
            const value = event.target.value;
            onGradeFilter(
              value === "all" ? "all" : (Number(value) as AiyoGrade),
            );
          }}
          className="min-h-10 rounded-xl border border-[var(--as-line)] bg-white px-3 text-sm font-medium"
        >
          <option value="all">{studio.allGrades}</option>
          {AIYO_GRADES.map((item) => (
            <option key={item} value={item}>
              Grade {item}
            </option>
          ))}
        </select>

        <select
          aria-label={copy.subject}
          value={subjectFilter}
          onChange={(event) =>
            onSubjectFilter(event.target.value as "all" | AiyoSubject)
          }
          className="min-h-10 rounded-xl border border-[var(--as-line)] bg-white px-3 text-sm font-medium"
        >
          <option value="all">{studio.allSubjects}</option>
          {AIYO_SUBJECTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
