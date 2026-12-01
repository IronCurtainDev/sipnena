import { Link } from "@tanstack/react-router";
import { ChevronRight, Edit3 } from "lucide-react";
import {
  enrolledStudentIdsForCourse,
  getCourseStatusCounts,
  pickLocalized,
  type Course,
  type CourseStoreState,
} from "@/data/courses";
import { formatGrade, formatMedium, formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";

interface StudentsHeaderProps {
  lang: AppLanguage;
  store: CourseStoreState;
  scopedCourse: Course;
  pendingCount: number;
}

export function StudentsHeader({
  lang,
  store,
  scopedCourse,
  pendingCount,
}: StudentsHeaderProps) {
  const courseTitle = pickLocalized(scopedCourse.title, lang);
  const counts = getCourseStatusCounts(store, scopedCourse.id);
  const approvedCount = enrolledStudentIdsForCourse(
    store,
    scopedCourse.id,
  ).length;

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)] p-5">
      <nav
        aria-label="Course access breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[var(--sn-text-secondary)]"
      >
        <Link to="/teacher/courses" className="hover:underline">
          My Courses
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          to="/teacher/courses/$courseId"
          params={{ courseId: scopedCourse.id }}
          className="max-w-xs truncate hover:underline"
        >
          {courseTitle}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[var(--sn-primary)]">Students</span>
      </nav>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[var(--sn-primary)]">
              {courseTitle}
            </h1>
            <span className="rounded-full border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)] uppercase">
              {scopedCourse.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {formatGrade(lang, scopedCourse.grade)} ·{" "}
            {formatSubject(lang, scopedCourse.subject)} ·{" "}
            {formatMedium(lang, scopedCourse.medium)} · {counts.totalLessons}{" "}
            lectures · {approvedCount} approved · {pendingCount} waiting
          </p>
        </div>

        <Link
          to="/teacher/courses/$courseId"
          params={{ courseId: scopedCourse.id }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--sn-primary-hover)]"
        >
          <Edit3 className="h-4 w-4" />
          Edit Course
        </Link>
      </div>
    </section>
  );
}
