import { useState } from "react";
import { BellRing, CalendarClock, ChevronDown, ChevronUp } from "lucide-react";
import {
  getCourseDeadlineRows,
  lessonKindLabel,
  pickLocalized,
  sendDeadlineReminder,
  type Course,
  type CourseStoreState,
  type DeadlineCompletionStatus,
} from "@/data/courses";

interface CourseDeadlinesPanelProps {
  store: CourseStoreState;
  course: Course;
  onSelectStudent: (studentId: string) => void;
  onToast: (msg: string) => void;
}

function statusPill(status: DeadlineCompletionStatus): {
  label: string;
  cls: string;
} {
  switch (status) {
    case "completed-on-time":
      return {
        label: "On time",
        cls: "bg-emerald-100 text-emerald-900",
      };
    case "completed-late":
      return {
        label: "Done late",
        cls: "bg-amber-100 text-amber-950",
      };
    case "overdue":
      return {
        label: "Overdue",
        cls: "bg-rose-100 text-rose-900",
      };
    case "due-soon":
      return {
        label: "Due soon",
        cls: "bg-amber-50 text-amber-900 border border-amber-200",
      };
    default:
      return {
        label: "Not done yet",
        cls: "bg-slate-100 text-slate-700",
      };
  }
}

export function CourseDeadlinesPanel({
  store,
  course,
  onSelectStudent,
  onToast,
}: CourseDeadlinesPanelProps) {
  const rows = getCourseDeadlineRows(store, course.id);
  const [expandedId, setExpandedId] = useState<string | null>(
    rows[0]?.lesson.id ?? null,
  );
  const courseTitle = pickLocalized(course.title);

  return (
    <section
      data-testid="teacher-deadlines-tracker"
      className="space-y-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--sn-text-main)]">
            <CalendarClock
              className="h-5 w-5 text-[var(--sn-primary)]"
              aria-hidden="true"
            />
            <span>Deadline &amp; Completion Tracker</span>
          </h2>
          <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
            Check who completed videos, notes, quizzes, and assignments before
            the deadline. Missed deadlines trigger automatic alerts for students
            and parents.
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-4 text-sm text-[var(--sn-text-secondary)]">
          No deadlines set on published lessons yet. Add a deadline date to any
          video, note, quiz, or assignment in the Course Builder to track
          completion here.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => {
            const title = pickLocalized(row.lesson.title);
            const open = expandedId === row.lesson.id;
            const overdueStudents = row.entries.filter(
              (e) => e.status === "overdue",
            );
            const remindTargets =
              overdueStudents.length > 0
                ? overdueStudents.map((e) => e.studentId)
                : row.missingStudents.map((s) => s.id);

            const handleRemind = () => {
              const count = sendDeadlineReminder({
                studentIds: remindTargets,
                courseId: course.id,
                lessonId: row.lesson.id,
                lessonTitle: title,
                courseTitle,
                dueAt: row.dueAt,
                notifyParent: true,
              });
              if (count > 0) {
                onToast(
                  `Reminder sent to ${count} student${count === 1 ? "" : "s"} and linked parents.`,
                );
              }
            };

            return (
              <article
                key={row.lesson.id}
                data-testid={`deadline-row-${row.lesson.id}`}
                className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)]/60 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(open ? null : row.lesson.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold capitalize text-[var(--sn-primary)]">
                        {lessonKindLabel(row.lesson.kind)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          row.isPastDue
                            ? "bg-rose-100 text-rose-900"
                            : "bg-slate-200 text-slate-800"
                        }`}
                      >
                        Due {row.dueAt.slice(0, 10)}
                      </span>
                      {row.counts.overdue > 0 ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                          System auto-notified ({row.counts.overdue})
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1.5 text-base font-extrabold text-[var(--sn-text-main)]">
                      {title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs font-bold">
                      <span className="text-emerald-800">
                        On time: {row.counts.onTime}
                      </span>
                      {row.counts.late > 0 ? (
                        <span className="text-amber-800">
                          Late: {row.counts.late}
                        </span>
                      ) : null}
                      {row.counts.overdue > 0 ? (
                        <span className="text-rose-800">
                          Overdue: {row.counts.overdue}
                        </span>
                      ) : null}
                      {row.counts.pending > 0 ? (
                        <span className="text-[var(--sn-text-secondary)]">
                          Pending: {row.counts.pending}
                        </span>
                      ) : null}
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {remindTargets.length > 0 ? (
                      <button
                        type="button"
                        data-testid={`notify-missing-${row.lesson.id}`}
                        onClick={handleRemind}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-3.5 text-xs font-bold text-white hover:bg-[var(--sn-primary-hover)]"
                      >
                        <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Notify{" "}
                          {overdueStudents.length > 0 ? "overdue" : "missing"} (
                          {remindTargets.length})
                        </span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setExpandedId(open ? null : row.lesson.id)}
                      aria-label={open ? "Hide students" : "Show students"}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)]"
                    >
                      {open ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {open ? (
                  <div className="border-t border-[var(--sn-border)] pt-3">
                    {row.entries.length === 0 ? (
                      <p className="text-sm text-[var(--sn-text-muted)]">
                        No students are enrolled in this course yet.
                      </p>
                    ) : (
                      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                        {row.entries.map((entry) => {
                          const pill = statusPill(entry.status);
                          return (
                            <li
                              key={entry.studentId}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 py-2"
                            >
                              <button
                                type="button"
                                onClick={() => onSelectStudent(entry.studentId)}
                                className="min-w-0 truncate text-left text-sm font-bold text-[var(--sn-primary)] hover:underline"
                              >
                                {entry.studentName}
                              </button>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {entry.scoreLabel ? (
                                  <span className="text-xs font-bold text-[var(--sn-text-secondary)]">
                                    {entry.scoreLabel}
                                  </span>
                                ) : null}
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${pill.cls}`}
                                >
                                  {pill.label}
                                </span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
