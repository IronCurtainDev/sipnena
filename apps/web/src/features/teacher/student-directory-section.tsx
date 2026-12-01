import { Link } from "@tanstack/react-router";
import { AlertTriangle, Search, Users } from "lucide-react";
import {
  getCourseProgressPercent,
  getStudentLastActiveAt,
  getStudentQuizAttempts,
  pickLocalized,
  studentHasCourseAccess,
  type Course,
  type CourseStoreState,
  type StudentAccount,
} from "@/data/courses";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import { CourseAccessCell } from "./course-access-cell";

export type StudentAccessFilter = "all" | "permitted" | "pending" | "locked";

interface StudentDirectorySectionProps {
  lang: AppLanguage;
  store: CourseStoreState;
  students: StudentAccount[];
  totalStudentCount: number;
  ownedCourses: Course[];
  scopedCourse: Course | null;
  activeCourseId: string;
  routeCourseId?: string;
  courseFilter: string;
  onCourseFilterChange: (courseId: string) => void;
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

function daysSince(iso: string | undefined): number {
  if (!iso) return 999;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

export function StudentDirectorySection({
  lang,
  store,
  students,
  totalStudentCount,
  ownedCourses,
  scopedCourse,
  activeCourseId,
  routeCourseId,
  courseFilter,
  onCourseFilterChange,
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
  return (
    <section className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-[var(--sn-primary)]">
          Student Directory &amp; Course Permissions ({students.length})
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "All Students"],
              ["permitted", "Has Access"],
              ["pending", "Pending Request"],
              ["locked", "No Access"],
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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
        {!routeCourseId ? (
          <select
            value={courseFilter}
            onChange={(e) => onCourseFilterChange(e.target.value)}
            aria-label="Filter by course"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-medium"
          >
            <option value="all">All my courses</option>
            {ownedCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {pickLocalized(c.title, lang)}
              </option>
            ))}
          </select>
        ) : null}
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
              : "Try clearing a filter to inspect other students."}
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
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Grade / Medium</th>
                <th className="py-2 pr-4">
                  {scopedCourse ? "Course Progress" : "Approved Courses"}
                </th>
                <th className="py-2 pr-4">Avg Quiz</th>
                <th className="py-2 pr-4">Course Access</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--sn-border)]">
              {students.map((stu) => {
                const approvedCount = ownedCourses.filter((c) =>
                  studentHasCourseAccess(store, c.id, stu.id),
                ).length;
                const prog = scopedCourse
                  ? getCourseProgressPercent(store, stu.id, scopedCourse.id)
                  : null;
                const attempts = getStudentQuizAttempts(store, stu.id);
                const avgQuiz =
                  attempts.length > 0
                    ? Math.round(
                        (attempts.reduce(
                          (s, a) => s + a.score / Math.max(1, a.total),
                          0,
                        ) /
                          attempts.length) *
                          100,
                      )
                    : null;
                const inactiveDays = daysSince(
                  getStudentLastActiveAt(store, stu.id),
                );
                const atRisk =
                  inactiveDays >= 7 || (avgQuiz !== null && avgQuiz < 50);

                return (
                  <tr key={stu.id} className="hover:bg-[var(--sn-olive)]/30">
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(stu.id)}
                        className="min-h-11 text-left font-bold text-[var(--sn-primary)] hover:underline"
                      >
                        <span className="block">{stu.name}</span>
                        {stu.email ? (
                          <span className="block text-xs font-normal text-[var(--sn-text-muted)]">
                            {stu.email}
                          </span>
                        ) : null}
                      </button>
                    </td>
                    <td className="py-3 pr-4 text-[var(--sn-text-secondary)]">
                      {formatGrade(lang, stu.grade)} ·{" "}
                      {formatMedium(lang, stu.medium)}
                    </td>
                    <td className="py-3 pr-4 font-bold">
                      {prog
                        ? `${prog.percent}%`
                        : `${approvedCount} / ${ownedCourses.length}`}
                    </td>
                    <td className="py-3 pr-4 font-bold">
                      {avgQuiz !== null ? `${avgQuiz}%` : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <CourseAccessCell
                        lang={lang}
                        store={store}
                        studentId={stu.id}
                        courseFilter={activeCourseId}
                        ownedCourses={ownedCourses}
                        pendingCourseIds={pendingByStudent.get(stu.id)}
                        onToast={onToast}
                      />
                    </td>
                    <td className="py-3">
                      {atRisk ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>At-risk</span>
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">
                          On track
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
