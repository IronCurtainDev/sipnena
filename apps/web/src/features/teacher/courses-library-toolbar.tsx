import { Link } from "@tanstack/react-router";
import type { Course } from "@repo/contracts";
import { Clock, FileUp, Plus, Search } from "lucide-react";
import type { TeacherCourseCopy } from "./course-strings";

type StatusFilter = "all" | Course["status"];

type FilterItem = { id: StatusFilter; label: string; count: number };

type Props = {
  copy: TeacherCourseCopy;
  hasActiveTeacher: boolean;
  courseCount: number;
  filters: FilterItem[];
  status: StatusFilter;
  query: string;
  onStatus: (status: StatusFilter) => void;
  onQuery: (query: string) => void;
  onImport: () => void;
  onNewCourse: () => void;
};

export function CoursesLibraryToolbar({
  copy,
  hasActiveTeacher,
  courseCount,
  filters,
  status,
  query,
  onStatus,
  onQuery,
  onImport,
  onNewCourse,
}: Props) {
  return (
    <>
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-cream)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--nl-primary)]">
            {copy.libraryTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)] sm:text-base">
            Create free tuition courses, publish lessons, and approve student
            access per course.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/teacher/students"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-bold text-amber-950 hover:bg-amber-100"
          >
            <Clock className="h-4 w-4 text-amber-700" />
            <span>Students & requests</span>
          </Link>
          <button
            type="button"
            onClick={onImport}
            disabled={!hasActiveTeacher || courseCount === 0}
            data-testid="teacher-import-day-pack"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)] disabled:opacity-50"
          >
            <FileUp className="h-4 w-4" />
            <span>Import day pack</span>
          </button>
          <button
            type="button"
            onClick={onNewCourse}
            disabled={!hasActiveTeacher}
            data-testid="teacher-new-course"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-extrabold text-white shadow-xs hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{copy.newCourseBtn}</span>
          </button>
        </div>
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onStatus(item.id)}
              className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                status === item.id
                  ? "bg-[var(--nl-primary)] text-white"
                  : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)] hover:bg-[var(--nl-olive)]"
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-[var(--nl-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="min-h-11 w-full rounded-xl border border-[var(--nl-border)] py-2 pr-3 pl-9 text-sm"
          />
        </div>
      </div>
    </>
  );
}
