import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronRight,
  Edit3,
  ShieldCheck,
  Users,
} from "lucide-react";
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
  scopedCourse: Course | null;
  ownedCourses: Course[];
  studentCount: number;
  pendingCount: number;
  totalApprovedSeats: number;
  routeCourseId?: string;
}

export function StudentsHeader({
  lang,
  store,
  scopedCourse,
  ownedCourses,
  studentCount,
  pendingCount,
  totalApprovedSeats,
  routeCourseId,
}: StudentsHeaderProps) {
  if (scopedCourse) {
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
          <span className="text-[var(--sn-primary)]">
            Students &amp; Access
          </span>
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
              lectures · {approvedCount} approved · {pendingCount} pending
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {routeCourseId ? (
              <Link
                to="/teacher/students"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3.5 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>All Courses &amp; Students</span>
              </Link>
            ) : null}
            <Link
              to="/teacher/courses/$courseId"
              params={{ courseId: scopedCourse.id }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--sn-primary-hover)]"
            >
              <Edit3 className="h-4 w-4" />
              <span>Edit Course</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-3">
      {routeCourseId ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
          <span>
            Course <code className="font-bold">{routeCourseId}</code> is not in
            your active teacher library yet. Showing all courses instead.
          </span>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/teacher/courses"
              className="inline-flex min-h-10 items-center rounded-xl bg-amber-900 px-3 text-xs font-bold text-white"
            >
              My Courses
            </Link>
            <Link
              to="/teacher/students"
              className="inline-flex min-h-10 items-center rounded-xl border border-amber-300 bg-white px-3 text-xs font-bold text-amber-950"
            >
              All Students
            </Link>
          </div>
        </div>
      ) : null}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)] p-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--sn-primary)]">
            Students &amp; Course Access
          </h1>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            Approve student access requests and grant or revoke access for each
            course you teach.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3.5 py-2 text-sm font-bold text-[var(--sn-primary)]">
          <Users className="h-4 w-4" />
          <span>{studentCount} signed-up students</span>
        </span>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div
          className={`rounded-2xl border p-4 ${
            pendingCount > 0
              ? "border-amber-300 bg-amber-50"
              : "border-[var(--sn-border)] bg-[var(--sn-surface)]"
          }`}
        >
          <p className="text-xs font-bold uppercase text-[var(--sn-text-muted)]">
            Pending Requests
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--sn-primary)]">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
          <p className="flex items-center gap-1 text-xs font-bold uppercase text-[var(--sn-text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Approved Seats</span>
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {totalApprovedSeats}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
          <p className="text-xs font-bold uppercase text-[var(--sn-text-muted)]">
            Active Courses
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--sn-primary)]">
            {ownedCourses.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
          <p className="text-xs font-bold uppercase text-[var(--sn-text-muted)]">
            Students
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--sn-primary)]">
            {studentCount}
          </p>
        </div>
      </div>
    </div>
  );
}
