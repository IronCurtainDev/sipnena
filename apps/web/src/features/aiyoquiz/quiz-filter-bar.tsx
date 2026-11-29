import { AIYO_GRADES, type AiyoGrade } from "@repo/contracts";
import { Search, X } from "lucide-react";
import {
  type AudienceFilter,
  subjectsForFilter,
} from "./catalogue";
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
      className={`min-h-10 shrink-0 rounded-full px-3.5 text-sm font-semibold transition-colors ${
        pressed
          ? "bg-[var(--as-pink)] text-white shadow-xs"
          : "bg-white text-[var(--as-ink)] ring-1 ring-[var(--as-line)] hover:bg-[var(--as-track)]"
      }`}
    >
      {label}
    </button>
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

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--as-line)] bg-white p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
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
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--as-muted)]">
          {studio.audienceLabel}
        </p>
        <div
          role="group"
          aria-label={studio.audienceLabel}
          className="flex gap-2 overflow-x-auto pb-1"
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
        </div>
      </div>

      {showGrades ? (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--as-muted)]">
            {studio.gradeLabel}
          </p>
          <div
            role="group"
            aria-label={copy.grade}
            className="flex gap-2 overflow-x-auto pb-1"
          >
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
          </div>
        </div>
      ) : null}

      {showSubjects ? (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--as-muted)]">
            {studio.subjectLabel}
          </p>
          <div
            role="group"
            aria-label={copy.subject}
            className="flex gap-2 overflow-x-auto pb-1"
          >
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
          </div>
        </div>
      ) : null}
    </div>
  );
}
