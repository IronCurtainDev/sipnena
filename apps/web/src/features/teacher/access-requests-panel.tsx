import { Check, Clock, X } from "lucide-react";
import {
  approveCourseAccessRequest,
  pickLocalized,
  rejectCourseAccessRequest,
  TeacherMutationError,
  type Course,
  type CourseAccessRequest,
  type StudentAccount,
} from "@/data/courses";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";

interface AccessRequestsPanelProps {
  lang: AppLanguage;
  requests: CourseAccessRequest[];
  ownedCourses: Course[];
  students: StudentAccount[];
  onToast: (msg: string) => void;
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "ST";
}

function formatRequestTime(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms).toLocaleDateString("en-LK", {
    month: "short",
    day: "numeric",
  });
}

export function AccessRequestsPanel({
  lang,
  requests,
  ownedCourses,
  students,
  onToast,
}: AccessRequestsPanelProps) {
  const courseById = new Map(ownedCourses.map((c) => [c.id, c]));
  const studentById = new Map(students.map((s) => [s.id, s]));

  const pending = [...requests]
    .filter((r) => courseById.has(r.courseId) && r.status === "pending")
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));

  if (pending.length === 0) return null;

  const handleApprove = (req: CourseAccessRequest) => {
    try {
      approveCourseAccessRequest(req.id);
      onToast(`Approved access for ${req.studentName}`);
    } catch (err) {
      onToast(
        err instanceof TeacherMutationError
          ? err.message
          : "Could not approve request.",
      );
    }
  };

  const handleReject = (req: CourseAccessRequest) => {
    try {
      rejectCourseAccessRequest(req.id);
      onToast(`Rejected access for ${req.studentName}`);
    } catch (err) {
      onToast(
        err instanceof TeacherMutationError
          ? err.message
          : "Could not reject request.",
      );
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-5">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-amber-950">
          <Clock className="h-5 w-5" />
          <span>Waiting for you</span>
          <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
            {pending.length}
          </span>
        </h2>
        <p className="mt-0.5 text-xs text-amber-900/80">
          Approve to unlock lessons. Reject if this request is not for your
          class. To remove access later, use Revoke in the student list below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 2xl:grid-cols-2">
        {pending.map((req) => {
          const course = courseById.get(req.courseId);
          const student = studentById.get(req.studentId);
          const courseTitle = course
            ? pickLocalized(course.title, lang)
            : req.courseId;
          const dateLabel = formatRequestTime(req.requestedAt);

          return (
            <article
              key={req.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-white px-3 py-2.5 sm:flex-nowrap"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--sn-sage)] text-xs font-extrabold text-[var(--sn-primary)]"
              >
                {initialsFor(req.studentName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-[var(--sn-text-main)]">
                  {req.studentName}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--sn-text-muted)]">
                  {student ? (
                    <span>
                      {formatGrade(lang, student.grade)} ·{" "}
                      {formatMedium(lang, student.medium)}
                    </span>
                  ) : null}
                  <span className="font-semibold text-[var(--sn-primary)]">
                    {courseTitle}
                  </span>
                  {dateLabel ? <span>· {dateLabel}</span> : null}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApprove(req)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-3 text-xs font-bold text-white hover:bg-[var(--sn-primary-hover)]"
                >
                  <Check className="h-4 w-4" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleReject(req)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <X className="h-4 w-4" />
                  Reject
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
