import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarClock,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import type { CourseAccessRequest, StudentAccount } from "@/data/courses";

interface TeacherHomeAlertsProps {
  pendingAccessRequests: CourseAccessRequest[];
  atRiskStudents: StudentAccount[];
  overdueSummary?: {
    overdueTaskCount: number;
    overdueStudentCount: number;
    firstOverdueCourseId: string | null;
  };
}

export function TeacherHomeAlerts({
  pendingAccessRequests,
  atRiskStudents,
  overdueSummary,
}: TeacherHomeAlertsProps) {
  const hasOverdue = Boolean(
    overdueSummary && overdueSummary.overdueTaskCount > 0,
  );
  if (
    pendingAccessRequests.length === 0 &&
    atRiskStudents.length === 0 &&
    !hasOverdue
  ) {
    return null;
  }

  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {hasOverdue && overdueSummary ? (
        <div
          data-testid="teacher-overdue-alert"
          className="relative overflow-hidden rounded-3xl border border-rose-200 bg-[linear-gradient(135deg,#fff1f2,#ffffff)] p-5"
        >
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white text-rose-800 shadow-xs ring-1 ring-rose-100">
                <CalendarClock className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-rose-950">
                  {overdueSummary.overdueTaskCount} missed deadline
                  {overdueSummary.overdueTaskCount === 1 ? "" : "s"} (
                  {overdueSummary.overdueStudentCount} student
                  {overdueSummary.overdueStudentCount === 1 ? "" : "s"})
                </h3>
                <p className="mt-0.5 text-xs text-rose-900/80">
                  System alerts are active for overdue students and linked
                  parents. Review and send a reminder.
                </p>
              </div>
            </div>
            {overdueSummary.firstOverdueCourseId ? (
              <Link
                to="/teacher/courses/$courseId/students"
                params={{ courseId: overdueSummary.firstOverdueCourseId }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-rose-700 px-4 text-xs font-bold text-white transition-colors hover:bg-rose-800"
              >
                Check deadlines
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
      {pendingAccessRequests.length > 0 ? (
        <div className="relative overflow-hidden rounded-3xl border border-teal-200 bg-[linear-gradient(135deg,#f0fdfa,#ffffff)] p-5">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-teal-200/50 blur-3xl"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white text-teal-800 shadow-xs ring-1 ring-teal-100">
                <ShieldCheck className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-[#0B3B3C]">
                  {pendingAccessRequests.length} course access request
                  {pendingAccessRequests.length === 1 ? "" : "s"}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--sn-text-secondary)]">
                  Students are waiting for permission to join your courses.
                </p>
              </div>
            </div>
            <Link
              to="/teacher/students"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#0B3B3C] px-4 text-xs font-bold text-white transition-colors hover:bg-[#052e25]"
            >
              Review
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      ) : null}

      {atRiskStudents.length > 0 ? (
        <div className="relative overflow-hidden rounded-3xl border border-amber-200 bg-[linear-gradient(135deg,#fffbeb,#ffffff)] p-5">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-amber-200/50 blur-3xl"
          />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white text-amber-800 shadow-xs ring-1 ring-amber-100">
                  <TriangleAlert className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-amber-950">
                    {`Students who need help (${atRiskStudents.length})`}
                  </h3>
                  <p className="mt-0.5 text-xs text-amber-900/75">
                    Low scores or no recent activity.
                  </p>
                </div>
              </div>
              <Link
                to="/teacher/students"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0B3B3C] hover:underline"
              >
                {"View students"}
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {atRiskStudents.slice(0, 4).map((stu) => (
                <Link
                  key={stu.id}
                  to="/teacher/students"
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1.5 text-xs font-bold text-amber-950 transition-colors hover:bg-amber-100"
                >
                  <Sparkles className="size-3 text-amber-600" aria-hidden />
                  {stu.name} (G{stu.grade})
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
