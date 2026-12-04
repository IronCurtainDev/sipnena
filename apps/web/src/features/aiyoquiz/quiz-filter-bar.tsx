import type { ReactNode } from "react";
import { AIYO_GRADES, type AiyoGrade } from "@repo/contracts";
import { Search, X } from "lucide-react";
import { type AudienceFilter, subjectsForFilter } from "./catalogue";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";
import type { AiyoSubject } from "./types";

export type QuizStatusFilter = "all" | "ready" | "draft";

type ChipProps = {
  label: string;
  pressed: boolean;
  testId?: string;
  onClick: () => void;
};

function FilterChip({ label, pressed, testId, onClick }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      data-testid={testId}
      onClick={onClick}
      className={`min-h-10 shrink-0 rounded-xl px-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
        pressed
          ? "bg-[var(--as-ink)] text-white shadow-sm"
          : "border border-[var(--as-line)] bg-white text-[var(--as-ink)] hover:border-[var(--as-pink)]/30 hover:bg-[var(--as-pink-soft)]/20"
      }`}
    >
      {label}
    </button>
  );
}

function FilterGroup({
  label,
  ariaLabel,
  children,
}: {
  label: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel ?? label}
      className="min-w-0 space-y-2"
    >
      <p className="text-xs font-bold tracking-wide text-[var(--as-muted)] uppercase">
        {label}
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1">{children}</div>
    </div>
  );
}

type QuizFilterBarProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  counts: { all: number; ready: number; draft: number };
  statusFilter: QuizStatusFilter;
  audience: AudienceFilter;
  gradeFilter: "all" | AiyoGrade;
  subjectFilter: "all" | AiyoSubject;
  search: string;
  onStatusFilter: (value: QuizStatusFilter) => void;
  onAudience: (value: AudienceFilter) => void;
  onGradeFilter: (value: "all" | AiyoGrade) => void;
  onSubjectFilter: (value: "all" | AiyoSubject) => void;
  onSearch: (value: string) => void;
};

export function AiyoQuizFilterBar({
  copy,
  studio,
  counts,
  statusFilter,
  audience,
  gradeFilter,
  subjectFilter,
  search,
  onStatusFilter,
  onAudience,
  onGradeFilter,
  onSubjectFilter,
  onSearch,
}: QuizFilterBarProps) {
  const subjects = subjectsForFilter(audience, gradeFilter);
  const showGrades = audience === "school";
  const showSubjects = audience !== "all";

  const statuses = [
    ["all", studio.filterAll, counts.all],
    ["ready", studio.statusReady, counts.ready],
    ["draft", studio.statusDraft, counts.draft],
  ] as const;

  return (
    <div className="rounded-2xl border border-[var(--as-line)] bg-white p-3 shadow-[0_1px_2px_rgba(26,26,26,0.04)] sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label={studio.quizStatus}
          className="flex flex-wrap gap-1 rounded-xl bg-[var(--as-stage)] p-1"
        >
          {statuses.map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              aria-pressed={statusFilter === key}
              data-testid={`aiyoquiz-filter-${key}`}
              onClick={() => onStatusFilter(key)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors ${
                statusFilter === key
                  ? "bg-white text-[var(--as-ink)] shadow-xs"
                  : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
              }`}
            >
              {label}
              <span
                className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${
                  statusFilter === key
                    ? "bg-[var(--as-pink-soft)]/60 text-[var(--as-pink)]"
                    : "bg-white/70 text-[var(--as-muted)]"
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        <label className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--as-muted)]"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder={studio.searchPlaceholder}
            aria-label={studio.searchPlaceholder}
            data-testid="aiyoquiz-search"
            className="min-h-11 w-full rounded-xl border border-[var(--as-line)] bg-[var(--as-stage)]/60 pr-9 pl-9 text-sm outline-none transition-colors focus:border-[var(--as-pink)] focus:bg-white"
          />
          {search ? (
            <button
              type="button"
              aria-label={studio.clearFilters}
              onClick={() => onSearch("")}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--as-muted)] transition-colors hover:bg-white hover:text-[var(--as-ink)]"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
        </label>
      </div>

      <div className="mt-3 grid gap-3 border-t border-[var(--as-line)]/70 pt-3 md:grid-cols-2 xl:grid-cols-4">
        <FilterGroup
          label={studio.audienceLabel}
          ariaLabel={studio.audienceLabel}
        >
          <FilterChip
            label={studio.audienceAll}
            pressed={audience === "all"}
            testId="aiyoquiz-audience-all"
            onClick={() => onAudience("all")}
          />
          <FilterChip
            label={studio.audienceSchool}
            pressed={audience === "school"}
            testId="aiyoquiz-audience-school"
            onClick={() => onAudience("school")}
          />
          <FilterChip
            label={studio.audienceAdult}
            pressed={audience === "adult"}
            testId="aiyoquiz-audience-adult"
            onClick={() => onAudience("adult")}
          />
        </FilterGroup>

        {showGrades ? (
          <FilterGroup label={studio.gradeLabel} ariaLabel={copy.grade}>
            <FilterChip
              label={studio.allGrades}
              pressed={gradeFilter === "all"}
              testId="aiyoquiz-grade-all"
              onClick={() => onGradeFilter("all")}
            />
            {AIYO_GRADES.map((item) => (
              <FilterChip
                key={item}
                label={`Grade ${item}`}
                pressed={gradeFilter === item}
                testId={`aiyoquiz-grade-${item}`}
                onClick={() => onGradeFilter(item)}
              />
            ))}
          </FilterGroup>
        ) : null}

        {showSubjects ? (
          <FilterGroup label={studio.subjectLabel} ariaLabel={copy.subject}>
            <FilterChip
              label={studio.allSubjects}
              pressed={subjectFilter === "all"}
              testId="aiyoquiz-subject-all"
              onClick={() => onSubjectFilter("all")}
            />
            {subjects.map((item) => (
              <FilterChip
                key={item}
                label={item}
                pressed={subjectFilter === item}
                testId={`aiyoquiz-subject-${item}`}
                onClick={() => onSubjectFilter(item)}
              />
            ))}
          </FilterGroup>
        ) : null}
      </div>
    </div>
  );
}
