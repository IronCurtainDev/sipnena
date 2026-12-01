import { Link } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";
import {
  pickLocalized,
  type Course,
  type CourseStoreState,
  type StudentAccount,
} from "@/data/courses";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import { StudentDirectoryRow } from "./student-directory-row";

export type StudentAccessFilter = "all" | "permitted" | "pending" | "locked";

interface StudentDirectorySectionProps {
  lang: AppLanguage;
  store: CourseStoreState;
  students: StudentAccount[];
  totalStudentCount: number;
  ownedCourses: Course[];
  scopedCourse: Course;
  accessFilter: StudentAccessFilter;
  onAccessFilterChange: (filter: StudentAccessFilter) => void;
  gradeFilter: string;
  onGradeFilterChange: (grade: string) => void;
  mediumFilter: string;
  onMediumFilterChange: (medium: string) => void;
  query: string;
  onQueryChange: (q: string) => void;
  pendingByStudent: Map<string, Set<string>>;
  onSelectStudent: (studentId: string) => void;
  onToast: (msg: string) => void;
}

export function StudentDirectorySection({
  lang,
  store,
  students,
  totalStudentCount,
  ownedCourses,
  scopedCourse,
  accessFilter,
  onAccessFilterChange,
  gradeFilter,
  onGradeFilterChange,
  mediumFilter,
  onMediumFilterChange,
  query,
  onQueryChange,
  pendingByStudent,
  onSelectStudent,
  onToast,
}: StudentDirectorySectionProps) {
  const scopeLabel = pickLocalized(scopedCourse.title, lang);

  return (
    <section className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-[var(--sn-primary)]">
            Students ({students.length})
          </h2>
          <p className="text-xs text-[var(--sn-text-muted)]">
            Grant or revoke access for {scopeLabel}. Revoke only appears here.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "All"],
              ["permitted", "Has access"],
              ["pending", "Pending"],
              ["locked", "No access"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onAccessFilterChange(id)}
              className={`min-h-10 rounded-full px-3 text-xs font-bold transition ${
                accessFilter === id
                  ? "bg-[var(--sn-primary)] text-white"
                  : "border border-[var(--sn-border)] text-[var(--sn-text-secondary)] hover:bg-[var(--sn-olive)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[minmax(0,1fr)_9rem_10rem]">
        <label className="relative col-span-2 flex items-center sm:col-span-1">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--sn-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search student or email..."
            className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] pl-9 pr-3 text-sm"
          />
        </label>
        <select
          value={gradeFilter}
          onChange={(e) => onGradeFilterChange(e.target.value)}
          aria-label="Filter by grade"
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-medium"
        >
          <option value="all">All grades</option>
          {[6, 7, 8, 9, 10, 11].map((g) => (
            <option key={g} value={g}>
              {formatGrade(lang, g)}
            </option>
          ))}
        </select>
        <select
          value={mediumFilter}
          onChange={(e) => onMediumFilterChange(e.target.value)}
          aria-label="Filter by medium"
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-medium"
        >
          <option value="all">All mediums</option>
          {(["si", "ta", "en"] as const).map((m) => (
            <option key={m} value={m}>
              {formatMedium(lang, m)}
            </option>
          ))}
        </select>
      </div>

      {students.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-8 text-center">
          <Users className="mx-auto h-8 w-8 text-[var(--sn-primary)] opacity-50" />
          <p className="mt-2 text-sm font-bold text-[var(--sn-text-main)]">
            {totalStudentCount === 0
              ? "No student accounts yet"
              : "No students match your current filters"}
          </p>
          <p className="mt-1 text-xs text-[var(--sn-text-secondary)]">
            {totalStudentCount === 0
              ? "Students sign up from their portal and request access to your courses."
              : "Clear a filter to see other students."}
          </p>
          {totalStudentCount === 0 && ownedCourses.length === 0 ? (
            <Link
              to="/teacher/courses"
              className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white"
            >
              Go to My Courses
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--sn-border)] text-xs uppercase text-[var(--sn-text-muted)]">
                <th className="py-2 pr-4 whitespace-nowrap">Student</th>
                <th className="py-2 pr-4 whitespace-nowrap">Progress</th>
                <th className="py-2 pr-4 whitespace-nowrap">Course Access</th>
                <th className="py-2 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--sn-border)]">
              {students.map((student) => (
                <StudentDirectoryRow
                  key={student.id}
                  lang={lang}
                  store={store}
                  student={student}
                  scopedCourse={scopedCourse}
                  pendingCourseIds={pendingByStudent.get(student.id)}
                  onSelectStudent={onSelectStudent}
                  onToast={onToast}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
