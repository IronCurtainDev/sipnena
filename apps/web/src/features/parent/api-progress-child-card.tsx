import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock } from "lucide-react";
import type { ParentChild } from "@repo/contracts";
import {
  formatRelativeTime,
  formatStudyDuration,
} from "@/features/learning-tracking/format-tracking";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { formatGrade } from "@/lib/i18n-common";
import {
  mapChildCoursesToStats,
  mapParentChildToStudent,
} from "./parent-api-mappers";
import { useParentChildCourses } from "./use-parent-api";

export function ParentApiProgressChildCard({ child }: { child: ParentChild }) {
  const courses = useParentChildCourses(child.studentUserId);
  const rawCourses = courses.data ?? [];
  const student = mapParentChildToStudent(child);
  const stats = mapChildCoursesToStats(rawCourses);
  const totalWatchedSec = rawCourses.reduce(
    (sum, c) => sum + (c.totalWatchedSec ?? 0),
    0,
  );

  return (
    <article className="space-y-5 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--nl-border)] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--nl-primary)] text-base font-bold text-white">
            {student.avatarInitials}
          </div>
          <div>
            <Link
              to="/parent/child/$studentId"
              params={{ studentId: student.id }}
              className="text-lg font-extrabold text-[var(--nl-text-main)] hover:underline"
            >
              {student.name}
            </Link>
            <p className="text-xs font-semibold text-[var(--nl-text-secondary)]">
              {formatGrade("en", student.grade)} · {stats.enrolledCourses}{" "}
              courses · {stats.lessonsCompleted} lessons done ·{" "}
              {stats.quizAttempts} quiz attempt
              {stats.quizAttempts === 1 ? "" : "s"} ·{" "}
              {formatStudyDuration(totalWatchedSec)} watched
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {stats.overdueCount > 0 ? (
            <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-900">
              {stats.overdueCount} overdue
            </span>
          ) : null}
          <Link
            to="/parent/child/$studentId"
            params={{ studentId: student.id }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--nl-olive)] px-3.5 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-sage)]"
          >
            <span>Detailed report</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {rawCourses.length === 0 ? (
        <p className="text-sm text-[var(--nl-text-secondary)]">
          No enrolled courses yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {rawCourses.map((course) => {
            const total = Math.max(course.totalPublishedLessons, 1);
            const pct = Math.round((course.completedLessons / total) * 100);
            return (
              <li key={course.courseId} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--nl-text-main)]">
                    {course.title}
                  </span>
                  <span className="text-xs font-extrabold tabular-nums text-[var(--nl-primary)]">
                    {pct}%
                  </span>
                </div>
                <ProgressBar
                  value={pct}
                  label={`${course.title} progress`}
                  heightClassName="h-2"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nl-text-muted)]">
                  <span className="tabular-nums">
                    {course.completedLessons}/{course.totalPublishedLessons}{" "}
                    lessons · {course.inProgressLessons} in progress ·{" "}
                    {course.quizAttemptsCount ?? 0} quizzes
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatStudyDuration(course.totalWatchedSec ?? 0)} ·{" "}
                    {formatRelativeTime(course.lastActivityAt)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
