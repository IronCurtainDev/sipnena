import { Check, Clock, Lock } from "lucide-react";
import {
  grantStudentCourseAccess,
  pickLocalized,
  revokeStudentCourseAccess,
  studentHasCourseAccess,
  TeacherMutationError,
  type Course,
  type CourseStoreState,
} from "@/data/courses";
import type { AppLanguage } from "@/lib/language";

interface CourseAccessCellProps {
  lang: AppLanguage;
  store: CourseStoreState;
  studentId: string;
  courseFilter: string;
  ownedCourses: Course[];
  pendingCourseIds?: Set<string>;
  onToast: (msg: string) => void;
}

export function CourseAccessCell({
  lang,
  store,
  studentId,
  courseFilter,
  ownedCourses,
  pendingCourseIds,
  onToast,
}: CourseAccessCellProps) {
  const toggleCourse = (course: Course, hasAccess: boolean) => {
    try {
      if (hasAccess) revokeStudentCourseAccess(course.id, studentId);
      else grantStudentCourseAccess(course.id, studentId);
      const title = pickLocalized(course.title, lang);
      onToast(
        hasAccess ? `Revoked access to ${title}` : `Granted access to ${title}`,
      );
    } catch (err) {
      onToast(
        err instanceof TeacherMutationError
          ? err.message
          : "Could not update course access.",
      );
    }
  };

  if (ownedCourses.length === 0) {
    return (
      <span className="text-xs text-[var(--sn-text-muted)]">
        Create a course first
      </span>
    );
  }

  const targetCourses =
    courseFilter && courseFilter !== "all"
      ? ownedCourses.filter((c) => c.id === courseFilter)
      : ownedCourses;

  return (
    <div className="flex flex-wrap gap-1.5">
      {targetCourses.map((course) => {
        const hasAccess = studentHasCourseAccess(store, course.id, studentId);
        const isPending = !hasAccess && pendingCourseIds?.has(course.id);
        const title = pickLocalized(course.title, lang);

        const toneCls = hasAccess
          ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          : isPending
            ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            : "border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-secondary)] hover:bg-[var(--sn-olive)] hover:text-[var(--sn-primary)]";

        return (
          <button
            key={course.id}
            type="button"
            onClick={() => toggleCourse(course, hasAccess)}
            title={
              hasAccess
                ? `Revoke access to ${title}`
                : isPending
                  ? `Approve pending request for ${title}`
                  : `Grant access to ${title}`
            }
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${toneCls}`}
          >
            {hasAccess ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : isPending ? (
              <Clock className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Lock className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="max-w-40 truncate">{title}</span>
            {isPending ? (
              <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-xs uppercase">
                Pending
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
