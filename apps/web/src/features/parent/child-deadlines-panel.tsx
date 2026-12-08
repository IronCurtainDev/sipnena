import { AlertTriangle, BookOpen, CalendarClock } from "lucide-react";
import {
  getParentDeadlineNotifications,
  getStudentDeadlineItems,
  lessonKindLabel,
  type CourseStoreState,
  type DeadlineCompletionStatus,
} from "@/data/courses";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import type { ParentCourseProgressRow } from "./child-stats";

interface ParentChildDeadlinesPanelProps {
  store: CourseStoreState;
  studentId: string;
  courseProgress: ParentCourseProgressRow[];
}

function statusTone(status: DeadlineCompletionStatus): {
  label: string;
  cls: string;
} {
  switch (status) {
    case "completed-on-time":
      return { label: "Done on time", cls: "bg-emerald-100 text-emerald-900" };
    case "completed-late":
      return { label: "Done late", cls: "bg-amber-100 text-amber-950" };
    case "overdue":
      return { label: "Overdue", cls: "bg-rose-100 text-rose-900" };
    case "due-soon":
      return { label: "Due soon", cls: "bg-amber-50 text-amber-900" };
    default:
      return { label: "Upcoming", cls: "bg-slate-100 text-slate-700" };
  }
}

export function ParentChildDeadlinesPanel({
  store,
  studentId,
  courseProgress,
}: ParentChildDeadlinesPanelProps) {
  const deadlines = getStudentDeadlineItems(store, studentId);
  const alerts = getParentDeadlineNotifications(store, [studentId]);

  return (
    <div className="space-y-6">
      {alerts.length > 0 ? (
        <section
          data-testid="parent-child-alerts"
          className="space-y-3 rounded-3xl border border-rose-200 bg-rose-50/70 p-5"
        >
          <h3 className="flex items-center gap-2 text-base font-extrabold text-rose-950">
            <AlertTriangle className="h-5 w-5 text-rose-700" aria-hidden />
            <span>Notifications &amp; Missed Deadlines ({alerts.length})</span>
          </h3>
          <ul className="space-y-2">
            {alerts.map((alert) => (
              <li
                key={alert.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-white px-4 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-[var(--nl-text-main)]">
                    {alert.title}
                  </p>
                  <p className="text-xs text-[var(--nl-text-secondary)]">
                    {alert.message}
                  </p>
                </div>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
                  {alert.source === "system"
                    ? "System alert"
                    : "Teacher reminder"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
            <BookOpen
              className="h-5 w-5 text-[var(--nl-primary)]"
              aria-hidden
            />
            <span>Course Progress</span>
          </h3>
          {courseProgress.length === 0 ? (
            <p className="text-sm text-[var(--nl-text-secondary)]">
              Not enrolled in any published courses yet.
            </p>
          ) : (
            <div className="space-y-4">
              {courseProgress.map((row) => (
                <div key={row.courseId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm font-bold">
                    <span className="truncate text-[var(--nl-text-main)]">
                      {row.title}
                    </span>
                    <span className="shrink-0 text-xs text-[var(--nl-primary)]">
                      {row.completed}/{row.total} lessons ({row.percent}%)
                    </span>
                  </div>
                  <ProgressBar value={row.percent} label={row.title} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section
          data-testid="parent-child-deadlines"
          className="space-y-4 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs"
        >
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
            <CalendarClock
              className="h-5 w-5 text-[var(--nl-primary)]"
              aria-hidden
            />
            <span>Deadlines &amp; Completion</span>
          </h3>
          {deadlines.length === 0 ? (
            <p className="text-sm text-[var(--nl-text-secondary)]">
              No deadlines assigned yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {deadlines.map((item) => {
                const badge = statusTone(item.status);
                return (
                  <li
                    key={item.lessonId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--nl-text-main)]">
                        {item.lessonTitle}
                      </p>
                      <p className="text-xs text-[var(--nl-text-secondary)]">
                        {item.courseTitle} · {lessonKindLabel(item.lessonKind)}{" "}
                        · Due {item.dueAt?.slice(0, 10)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.scoreLabel ? (
                        <span className="text-xs font-bold text-[var(--nl-primary)]">
                          {item.scoreLabel}
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
