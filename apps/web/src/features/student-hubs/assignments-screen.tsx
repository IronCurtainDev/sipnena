import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { FileCheck2 } from "lucide-react";
import type { CourseAssignmentSubmission, CourseLesson } from "@repo/contracts";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import {
  useStudentCoursesByIds,
  useStudentEnrollments,
  useStudentSubmissions,
} from "@/features/student/use-student-courses";
import { formatGrade } from "@/lib/i18n-common";
import {
  STUDENT_ASSIGN_COPY,
  statusBadgeClass,
  statusLabel,
} from "./assignment-status-copy";

type Status = "todo" | "submitted" | "graded" | "overdue";

function resolveStatus(
  lesson: CourseLesson,
  submission: CourseAssignmentSubmission | undefined,
): Status {
  if (submission?.gradedAt) return "graded";
  if (submission) return "submitted";
  if (lesson.dueAt && Date.parse(lesson.dueAt) < Date.now()) return "overdue";
  return "todo";
}

export function StudentAssignmentsScreen() {
  const t = STUDENT_ASSIGN_COPY;
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const enrollmentsQuery = useStudentEnrollments();
  const submissionsQuery = useStudentSubmissions();
  const enrollments = enrollmentsQuery.data?.data ?? [];
  const courseIds = enrollments.map((row) => row.courseId);
  const courseQueries = useStudentCoursesByIds(courseIds);

  const entries = useMemo(() => {
    const submissions = submissionsQuery.data?.data ?? [];
    const byLesson = new Map(
      submissions.map((row) => [row.lessonId, row] as const),
    );
    const rows: Array<{
      lesson: CourseLesson;
      courseTitle: string;
      courseGrade: number;
      status: Status;
      submission?: CourseAssignmentSubmission;
    }> = [];
    for (const q of courseQueries) {
      const course = q.data;
      if (!course) continue;
      for (const lesson of course.lessons) {
        if (lesson.kind !== "assignment" || lesson.status !== "published") {
          continue;
        }
        const submission = byLesson.get(lesson.id);
        rows.push({
          lesson,
          courseTitle: course.title,
          courseGrade: course.grade,
          status: resolveStatus(lesson, submission),
          submission,
        });
      }
    }
    return rows;
  }, [courseQueries, submissionsQuery.data?.data]);

  const visible = entries.filter((row) =>
    statusFilter === "all" ? true : row.status === statusFilter,
  );
  const counts = {
    all: entries.length,
    todo: entries.filter((e) => e.status === "todo").length,
    submitted: entries.filter((e) => e.status === "submitted").length,
    graded: entries.filter((e) => e.status === "graded").length,
    overdue: entries.filter((e) => e.status === "overdue").length,
  };
  const loading = enrollmentsQuery.isLoading || submissionsQuery.isLoading;

  return (
    <SipNenaPortalShell title={t.title} roleOverride="student">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)] p-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--sn-primary)]">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {t.subtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 py-2 text-sm font-bold text-[var(--sn-primary)]">
          <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          {entries.length}
        </span>
      </section>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", t.all, counts.all],
            ["todo", t.todo, counts.todo],
            ["submitted", t.submitted, counts.submitted],
            ["graded", t.graded, counts.graded],
            ["overdue", t.overdue, counts.overdue],
          ] as const
        ).map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            onClick={() => setStatusFilter(id)}
            className={`min-h-10 rounded-full px-4 text-xs font-bold ${
              statusFilter === id
                ? "bg-[var(--sn-primary)] text-white"
                : "border border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)]"
            }`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-[var(--sn-text-secondary)]">Loading…</p>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center text-base text-[var(--sn-text-muted)]">
          {t.empty}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map(
            ({ lesson, courseTitle, courseGrade, status, submission }) => (
              <article
                key={lesson.id}
                className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[var(--sn-text-muted)]">
                      {formatGrade("en", courseGrade)} · {courseTitle}
                    </p>
                    <h2 className="mt-1 text-base font-extrabold text-[var(--sn-text-main)]">
                      {lesson.title}
                    </h2>
                    {lesson.dueAt ? (
                      <p className="mt-1 text-xs text-[var(--sn-text-secondary)]">
                        {t.dueLabel} {lesson.dueAt.slice(0, 10)}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${statusBadgeClass(status)}`}
                  >
                    {statusLabel("en", status)}
                    {status === "graded" && submission?.score != null
                      ? ` · ${submission.score}/${submission.maxScore}`
                      : ""}
                  </span>
                </div>
                <Link
                  to="/student/courses/$courseId"
                  params={{ courseId: lesson.courseId }}
                  className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white"
                >
                  Open course
                </Link>
              </article>
            ),
          )}
        </div>
      )}
    </SipNenaPortalShell>
  );
}
