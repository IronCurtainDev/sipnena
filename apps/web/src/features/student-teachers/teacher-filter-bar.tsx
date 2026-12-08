import { ArrowUpDown, ChevronDown, Search, X } from "lucide-react";

export type TeacherTrackFilter = "all" | "student" | "adult";
export type TeacherSortOption = "courses" | "name";

interface TeacherFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedTrack: TeacherTrackFilter;
  onTrackChange: (track: TeacherTrackFilter) => void;
  selectedSubject: string;
  onSubjectChange: (subject: string) => void;
  availableSubjects: string[];
  selectedMedium: string;
  onMediumChange: (medium: string) => void;
  sortBy: TeacherSortOption;
  onSortToggle: () => void;
  resultCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  searchPlaceholder: string;
}

const TRACK_OPTIONS: { id: TeacherTrackFilter; label: string }[] = [
  { id: "all", label: "All Teachers" },
  { id: "student", label: "School Students" },
  { id: "adult", label: "Adult & Career" },
];

export function TeacherFilterBar({
  search,
  onSearchChange,
  selectedTrack,
  onTrackChange,
  selectedSubject,
  onSubjectChange,
  availableSubjects,
  selectedMedium,
  onMediumChange,
  sortBy,
  onSortToggle,
  resultCount,
  hasActiveFilters,
  onResetFilters,
  searchPlaceholder,
}: TeacherFilterBarProps) {
  return (
    <section
      aria-label="Filter teachers"
      className="mt-5 space-y-3.5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        {TRACK_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onTrackChange(opt.id)}
            aria-pressed={selectedTrack === opt.id}
            data-testid={`teacher-track-${opt.id}`}
            className={`min-h-11 rounded-xl px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)] ${
              selectedTrack === opt.id
                ? "bg-[var(--nl-primary)] text-[var(--nl-cream)]"
                : "border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] text-[var(--nl-text-main)] hover:bg-[var(--nl-olive)]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1" htmlFor="student-teacher-search">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--nl-text-muted)]" />
          <input
            id="student-teacher-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            data-testid="student-teacher-search"
            className="min-h-[48px] w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] pl-11 pr-11 text-base text-[var(--nl-text-main)] outline-none focus:bg-[var(--nl-surface)] focus:ring-2 focus:ring-[var(--nl-primary)]"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear teacher search"
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--nl-text-muted)] hover:text-[var(--nl-text-main)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[165px]">
            <select
              aria-label="Filter teachers by subject"
              value={selectedSubject}
              onChange={(e) => onSubjectChange(e.target.value)}
              className="min-h-[48px] w-full cursor-pointer appearance-none rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] pl-3.5 pr-9 text-sm font-bold text-[var(--nl-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
            >
              <option value="all">All Subjects</option>
              {availableSubjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nl-text-muted)]"
              aria-hidden="true"
            />
          </div>

          <div className="relative min-w-[155px]">
            <select
              aria-label="Filter teachers by medium"
              value={selectedMedium}
              onChange={(e) => onMediumChange(e.target.value)}
              className="min-h-[48px] w-full cursor-pointer appearance-none rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] pl-3.5 pr-9 text-sm font-bold text-[var(--nl-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
            >
              <option value="all">All Mediums</option>
              <option value="si">Sinhala</option>
              <option value="ta">Tamil</option>
              <option value="en">English</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nl-text-muted)]"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={onSortToggle}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3.5 text-sm font-bold text-[var(--nl-text-main)] transition hover:bg-[var(--nl-olive)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
          >
            <ArrowUpDown className="h-4 w-4 text-[var(--nl-text-muted)]" />
            <span>{sortBy === "courses" ? "Most Courses" : "Name A–Z"}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-[var(--nl-text-secondary)]">
        <span>
          {resultCount} {resultCount === 1 ? "teacher" : "teachers"}
        </span>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-extrabold text-[var(--nl-primary)] underline-offset-2 hover:underline"
          >
            Reset filters
          </button>
        ) : null}
      </div>
    </section>
  );
}
