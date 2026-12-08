import { Link } from "@tanstack/react-router";
import { ChevronRight, Edit3, UserPlus } from "lucide-react";
import type { Course } from "@repo/contracts";
import { formatGrade, formatMedium, formatSubject } from "@/lib/i18n-common";

interface StudentsHeaderProps {
  scopedCourse: Course;
  pendingCount: number;
  approvedCount: number;
  lessonCount: number;
}

export function StudentsHeader({
  scopedCourse,
  pendingCount,
  approvedCount,
  lessonCount,
}: StudentsHeaderProps) {
  return (
    <section className="space-y-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-cream)] p-5">
      <nav
        aria-label="Course access breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[var(--nl-text-secondary)]"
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
          {scopedCourse.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[var(--nl-primary)]">Students</span>
      </nav>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[var(--nl-primary)]">
              {scopedCourse.title}
            </h1>
            <span className="rounded-full border border-[var(--nl-border)] bg-[var(--nl-surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-primary)] uppercase">
              {scopedCourse.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
            {formatGrade("en", scopedCourse.grade)} ·{" "}
            {formatSubject("en", scopedCourse.subject)} ·{" "}
            {formatMedium("en", scopedCourse.medium)} · {lessonCount} lectures ·{" "}
            {approvedCount} approved · {pendingCount} waiting
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#assign-student"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--nl-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)]"
          >
            <UserPlus className="h-4 w-4" />
            Assign student
          </a>
          <Link
            to="/teacher/courses/$courseId"
            params={{ courseId: scopedCourse.id }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
          >
            <Edit3 className="h-4 w-4" />
            Edit Course
          </Link>
        </div>
      </div>
    </section>
  );
}
