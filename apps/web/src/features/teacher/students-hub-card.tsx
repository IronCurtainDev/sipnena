import { Link } from "@tanstack/react-router";
import { Clock, ShieldCheck, Users } from "lucide-react";
import {
  enrolledStudentIdsForCourse,
  pickLocalized,
  type Course,
  type CourseStoreState,
} from "@/data/courses";
import {
  formatGrade,
  formatMedium,
  formatSubject,
} from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";

interface StudentsHubCardProps {
  lang: AppLanguage;
  store: CourseStoreState;
  course: Course;
  pendingCount: number;
}

export function StudentsHubCard({
  lang,
  store,
  course,
  pendingCount,
}: StudentsHubCardProps) {
  const approvedCount = enrolledStudentIdsForCourse(store, course.id).length;
  const title = pickLocalized(course.title, lang);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)] uppercase">
            {course.status}
          </span>
          {pendingCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              <Clock className="h-3 w-3" />
              {pendingCount} waiting
            </span>
          ) : null}
        </div>

        <h2 className="text-lg font-extrabold leading-snug text-[var(--sn-primary)]">
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--sn-text-muted)]">
          {formatGrade(lang, course.grade)} ·{" "}
          {formatSubject(lang, course.subject)} ·{" "}
          {formatMedium(lang, course.medium)}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            {approvedCount} approved
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--sn-surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--sn-text-main)]">
            <Users className="h-3.5 w-3.5 text-[var(--sn-primary)]" />
            Manage access
          </span>
        </div>
      </div>

      <Link
        to="/teacher/courses/$courseId/students"
        params={{ courseId: course.id }}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)]"
      >
        Manage students
      </Link>
    </article>
  );
}
