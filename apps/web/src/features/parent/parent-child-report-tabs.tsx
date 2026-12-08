import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  FileCheck2,
  MessageCircle,
} from "lucide-react";
import type { ParentChildReport } from "@repo/contracts";
import {
  formatRelativeTime,
  formatStudyDuration,
} from "@/features/learning-tracking/format-tracking";
import { TrackingMetricTile } from "@/features/learning-tracking/metric-tile";
import {
  TrackedActivityPanel,
  TrackedDoubtsPanel,
} from "@/features/learning-tracking/tracked-activity-panel";
import { TrackedAssignmentsPanel } from "@/features/learning-tracking/tracked-assignments-panel";
import { TrackedLessonsPanel } from "@/features/learning-tracking/tracked-lessons-panel";
import { TrackedQuizzesPanel } from "@/features/learning-tracking/tracked-quizzes-panel";
import { ProgressBar } from "@/features/portal-shell/progress-bar";

type ReportTab = "courses" | "quizzes" | "assignments" | "activity" | "doubts";

export function ParentChildReportTabs({
  report,
}: {
  report: ParentChildReport;
}) {
  const [tab, setTab] = useState<ReportTab>("courses");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [openCourseId, setOpenCourseId] = useState<string | null>(
    report.courses[0]?.courseId ?? null,
  );

  const visibleCourses =
    courseFilter === "all"
      ? report.courses
      : report.courses.filter((c) => c.courseId === courseFilter);
  const visibleQuizzes =
    courseFilter === "all"
      ? report.quizAttempts
      : report.quizAttempts.filter((q) => q.courseId === courseFilter);
  const visibleAssignments =
    courseFilter === "all"
      ? report.assignments
      : report.assignments.filter((a) => a.courseId === courseFilter);
  const visibleDoubts =
    courseFilter === "all"
      ? report.doubts
      : report.doubts.filter((d) => d.courseId === courseFilter);
  const visibleActivity =
    courseFilter === "all"
      ? report.activity
      : report.activity.filter((ev) => ev.courseId === courseFilter);

  const s = report.summary;

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <TrackingMetricTile
          icon={<BookOpen className="h-4 w-4 text-[var(--nl-primary)]" />}
          label="Course progress"
          value={`${s.completionPercent}%`}
          sub={`${s.completedLessons}/${s.totalPublishedLessons} lessons`}
        />
        <TrackingMetricTile
          icon={<Clock className="h-4 w-4 text-[var(--nl-primary)]" />}
          label="Study time"
          value={formatStudyDuration(s.totalWatchedSec)}
          sub={`${s.inProgressLessons} in progress`}
        />
        <TrackingMetricTile
          icon={<ClipboardCheck className="h-4 w-4 text-emerald-700" />}
          label="Quiz average"
          value={
            s.averageQuizPercent !== null ? `${s.averageQuizPercent}%` : "—"
          }
          sub={`${s.quizPassedCount}/${s.quizAttemptsCount} passed`}
        />
        <TrackingMetricTile
          icon={<FileCheck2 className="h-4 w-4 text-sky-700" />}
          label="Assignments"
          value={`${s.assignmentsSubmitted}/${s.assignmentsTotal}`}
          sub={
            s.averageAssignmentPercent !== null
              ? `Avg ${s.averageAssignmentPercent}%`
              : `${s.assignmentsGraded} graded`
          }
        />
        <TrackingMetricTile
          icon={
            <AlertTriangle
              className={`h-4 w-4 ${s.overdueCount > 0 ? "text-rose-700" : "text-emerald-700"}`}
            />
          }
          label="Overdue tasks"
          value={String(s.overdueCount)}
          sub={
            s.dueSoonCount > 0 ? `${s.dueSoonCount} due soon` : "On schedule"
          }
          tone={s.overdueCount > 0 ? "text-rose-700" : "text-emerald-700"}
        />
        <TrackingMetricTile
          icon={<Activity className="h-4 w-4 text-[var(--nl-primary)]" />}
          label="Last active"
          value={formatRelativeTime(s.lastActivityAt)}
          sub={`${s.doubtsAskedCount} question${s.doubtsAskedCount === 1 ? "" : "s"} asked`}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Child tracking sections"
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              [
                "courses",
                `Courses & Lessons (${visibleCourses.length})`,
                BookOpen,
              ],
              ["quizzes", `Quizzes (${visibleQuizzes.length})`, ClipboardCheck],
              [
                "assignments",
                `Assignments (${visibleAssignments.length})`,
                FileCheck2,
              ],
              [
                "activity",
                `Activity Trace (${visibleActivity.length})`,
                Activity,
              ],
              ["doubts", `Questions (${visibleDoubts.length})`, MessageCircle],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition sm:text-sm ${
                tab === id
                  ? "bg-[var(--nl-primary)] text-white"
                  : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {report.courses.length > 1 ? (
          <select
            aria-label="Filter by course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="min-h-11 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-xs font-bold text-[var(--nl-primary)] sm:text-sm"
          >
            <option value="all">All courses ({report.courses.length})</option>
            {report.courses.map((c) => (
              <option key={c.courseId} value={c.courseId}>
                {c.title}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {tab === "courses" ? (
        visibleCourses.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center text-sm text-[var(--nl-text-secondary)]">
            No enrolled courses yet.
          </p>
        ) : (
          <div className="space-y-4">
            {visibleCourses.map((course) => {
              const isOpen =
                visibleCourses.length === 1 || openCourseId === course.courseId;
              return (
                <section
                  key={course.courseId}
                  className="overflow-hidden rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenCourseId(isOpen ? null : course.courseId)
                    }
                    aria-expanded={isOpen}
                    className="w-full space-y-3 p-5 text-left transition hover:bg-[var(--nl-cream)]/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-[var(--nl-text-main)] sm:text-lg">
                          {course.title}
                        </h3>
                        <p className="text-xs font-medium text-[var(--nl-text-secondary)]">
                          {course.subject} · Grade {course.grade}
                          {course.teacherName ? ` · ${course.teacherName}` : ""}
                          {" · "}Studied{" "}
                          {formatStudyDuration(course.totalWatchedSec)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--nl-olive)] px-3 py-1 text-xs font-extrabold tabular-nums text-[var(--nl-primary)]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                          {course.completedLessons}/
                          {course.totalPublishedLessons} (
                          {course.completionPercent}%)
                        </span>
                        {course.averageQuizPercent !== null ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold tabular-nums text-emerald-900">
                            Quiz {course.averageQuizPercent}%
                          </span>
                        ) : null}
                        <ChevronDown
                          className={`h-4 w-4 text-[var(--nl-text-muted)] transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                    <ProgressBar
                      value={course.completionPercent}
                      label={`${course.title} progress`}
                      heightClassName="h-2"
                    />
                  </button>

                  {isOpen ? (
                    <div className="border-t border-[var(--nl-border)] bg-[var(--nl-cream)]/30 p-4">
                      <TrackedLessonsPanel lessons={course.lessons} />
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        )
      ) : null}

      {tab === "quizzes" ? (
        <TrackedQuizzesPanel
          attempts={visibleQuizzes}
          showCourseTitle={courseFilter === "all"}
        />
      ) : null}

      {tab === "assignments" ? (
        <TrackedAssignmentsPanel
          assignments={visibleAssignments}
          showCourseTitle={courseFilter === "all"}
        />
      ) : null}

      {tab === "activity" ? (
        <TrackedActivityPanel
          activity={visibleActivity}
          showCourseTitle={courseFilter === "all"}
        />
      ) : null}

      {tab === "doubts" ? (
        <TrackedDoubtsPanel
          doubts={visibleDoubts}
          showCourseTitle={courseFilter === "all"}
        />
      ) : null}
    </div>
  );
}
