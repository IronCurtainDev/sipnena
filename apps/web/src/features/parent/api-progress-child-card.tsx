import { Link } from "@tanstack/react-router";
import type { ParentChild } from "@repo/contracts";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { formatGrade } from "@/lib/i18n-common";
import {
  mapChildCoursesToStats,
  mapParentChildToStudent,
} from "./parent-api-mappers";
import { useParentChildCourses } from "./use-parent-api";

export function ParentApiProgressChildCard({ child }: { child: ParentChild }) {
  const courses = useParentChildCourses(child.studentUserId);
  const student = mapParentChildToStudent(child);
  const stats = mapChildCoursesToStats(courses.data ?? []);

  return (
    <article className="space-y-5 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sn-border)] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--sn-primary)] text-base font-bold text-white">
            {student.avatarInitials}
          </div>
          <div>
            <Link
              to="/parent/child/$studentId"
              params={{ studentId: student.id }}
              className="text-lg font-extrabold text-[var(--sn-text-main)] hover:underline"
            >
              {student.name}
            </Link>
            <p className="text-xs font-semibold text-[var(--sn-text-secondary)]">
              {formatGrade("en", student.grade)} · {stats.enrolledCourses}{" "}
              courses · {stats.lessonsCompleted} lessons done
            </p>
          </div>
        </div>
      </div>

      {stats.courseProgress.length === 0 ? (
        <p className="text-sm text-[var(--sn-text-secondary)]">
          No enrolled courses yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {stats.courseProgress.map((row) => (
            <li key={row.courseId} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--sn-text-main)]">
                  {row.title}
                </span>
                <span className="text-xs font-semibold text-[var(--sn-primary)]">
                  {row.percent}%
                </span>
              </div>
              <ProgressBar
                value={row.percent}
                label={`${row.title} progress`}
              />
              <p className="text-xs text-[var(--sn-text-muted)]">
                {row.completed} completed / {row.total} tracked lessons
              </p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
