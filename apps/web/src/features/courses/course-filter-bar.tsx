import { ArrowUpDown, ChevronDown, Search, X } from "lucide-react";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import {
  GRADES,
  type AccessFilter,
  type PriceFilter,
  type SortOption,
  type TrackFilter,
} from "./mock-data";
import { formatCourseString } from "./strings";
import type { CourseStrings } from "./strings.types";

interface CourseFilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedTrack: TrackFilter;
  onTrackChange: (track: TrackFilter) => void;
  selectedSubject: string;
  onSubjectChange: (s: string) => void;
  availableSubjects: string[];
  selectedGrade: string;
  onGradeChange: (g: string) => void;
  selectedMedium: string;
  onMediumChange: (m: string) => void;
  priceFilter: PriceFilter;
  onPriceFilterChange: (p: PriceFilter) => void;
  accessFilter: AccessFilter;
  onAccessFilterChange: (a: AccessFilter) => void;
  studentSignedIn: boolean;
  sortBy: SortOption;
  onSortToggle: () => void;
  courseCount: number;
  t: CourseStrings;
}

export function CourseFilterBar({
  searchQuery,
  onSearchChange,
  selectedTrack,
  onTrackChange,
  selectedSubject,
  onSubjectChange,
  availableSubjects,
  selectedGrade,
  onGradeChange,
  selectedMedium,
  onMediumChange,
  priceFilter,
  onPriceFilterChange,
  accessFilter,
  onAccessFilterChange,
  studentSignedIn,
  sortBy,
  onSortToggle,
  courseCount,
  t,
}: CourseFilterBarProps) {
  const extra = CATALOG_EXTRA_COPY;
  const trackOptions: { id: TrackFilter; label: string }[] = [
    { id: "all", label: "All Learners" },
    { id: "student", label: "School Students" },
    { id: "adult", label: "Adult & Career" },
  ];
  const priceOptions: { id: PriceFilter; label: string }[] = [
    { id: "all", label: "All Prices" },
    { id: "free", label: "Free" },
    { id: "paid", label: "Paid" },
  ];
  const accessOptions: { id: AccessFilter; label: string }[] = [
    { id: "all", label: extra.accessAll },
    { id: "unlocked", label: extra.accessUnlocked },
    { id: "pending", label: extra.accessPending },
    { id: "locked", label: extra.accessLocked },
  ];

  const countText =
    selectedGrade === "all"
      ? `${courseCount} ${courseCount === 1 ? t.courseSingularWord : t.coursesWord}`
      : formatCourseString(t.showingCoursesText, {
          count: courseCount,
          grade: selectedGrade,
        });

  return (
    <div className="space-y-3">
      <section
        aria-label="Search and filter courses"
        className="space-y-3.5 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          {trackOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onTrackChange(opt.id)}
              aria-pressed={selectedTrack === opt.id}
              data-testid={`course-track-${opt.id}`}
              className={`min-h-11 rounded-xl px-4 text-sm font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] motion-reduce:transition-none ${
                selectedTrack === opt.id
                  ? "bg-[var(--sn-primary)] text-[var(--sn-cream)]"
                  : "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--sn-text-muted)]"
              aria-hidden="true"
            />
            <input
              id="course-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchLabel}
              className="min-h-[48px] w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] pl-11 pr-12 text-base text-[var(--sn-text-main)] placeholder:text-[var(--sn-text-muted)] focus:bg-[var(--sn-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label={t.clearSearchAria}
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--sn-text-muted)] hover:text-[var(--sn-text-main)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[165px]">
              <select
                id="subject-filter-select"
                aria-label="Filter by subject"
                value={selectedSubject}
                onChange={(e) => onSubjectChange(e.target.value)}
                className="min-h-[48px] w-full cursor-pointer appearance-none rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] pl-3.5 pr-9 text-sm font-bold text-[var(--sn-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
              >
                <option value="all">All Subjects</option>
                {availableSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sn-text-muted)]"
                aria-hidden="true"
              />
            </div>

            <div className="relative min-w-[165px]">
              <select
                id="medium-filter-select"
                aria-label={t.mediumFilterLabel}
                value={selectedMedium}
                onChange={(e) => onMediumChange(e.target.value)}
                className="min-h-[48px] w-full cursor-pointer appearance-none rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] pl-3.5 pr-9 text-sm font-bold text-[var(--sn-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
              >
                <option value="all">{t.allMediumsOption}</option>
                <option value="si">{t.mediumSinhalaDesktop}</option>
                <option value="ta">{t.mediumTamilDesktop}</option>
                <option value="en">{t.mediumEnglishDesktop}</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sn-text-muted)]"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={onSortToggle}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3.5 text-sm font-bold text-[var(--sn-text-main)] transition hover:bg-[var(--sn-olive)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
            >
              <ArrowUpDown className="h-4 w-4 text-[var(--sn-text-muted)]" />
              <span>
                {sortBy === "popular" ? t.sortPopular : t.sortLessons}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {priceOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onPriceFilterChange(opt.id)}
              aria-pressed={priceFilter === opt.id}
              className={`min-h-11 rounded-xl px-4 text-sm font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] motion-reduce:transition-none ${
                priceFilter === opt.id
                  ? "bg-[var(--sn-primary)] text-[var(--sn-cream)]"
                  : "border border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
          {studentSignedIn
            ? accessOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onAccessFilterChange(opt.id)}
                  aria-pressed={accessFilter === opt.id}
                  className={`min-h-11 rounded-xl px-4 text-sm font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] motion-reduce:transition-none ${
                    accessFilter === opt.id
                      ? "bg-[var(--sn-primary)] text-[var(--sn-cream)]"
                      : "border border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))
            : null}
        </div>

        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--sn-text-muted)]">
            {t.gradeFilterLabel}
          </p>
          <div
            role="group"
            aria-label={t.gradeFilterLabel}
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              onClick={() => onGradeChange("all")}
              aria-pressed={selectedGrade === "all"}
              className={`min-h-12 rounded-xl px-3.5 text-sm font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] motion-reduce:transition-none ${
                selectedGrade === "all"
                  ? "bg-[var(--sn-primary)] text-[var(--sn-cream)]"
                  : "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
              }`}
            >
              {extra.allGrades}
            </button>
            {GRADES.map((g) => {
              const active = selectedGrade === g;
              const label = `${t.gradePrefix} ${g}`;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onGradeChange(g)}
                  aria-pressed={active}
                  className={`min-h-12 rounded-xl px-3.5 text-sm font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] motion-reduce:transition-none ${
                    active
                      ? "bg-[var(--sn-primary)] text-[var(--sn-cream)]"
                      : "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <p className="text-sm font-bold text-[var(--sn-text-secondary)]">
        {countText}
      </p>
    </div>
  );
}
