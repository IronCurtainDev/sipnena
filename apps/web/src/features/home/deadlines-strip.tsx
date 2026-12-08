import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock } from "lucide-react";
import {
  getStudentDeadlineItems,
  lessonKindLabel,
  resolveActiveStudentId,
  useCoursesStore,
} from "@/data/courses";

export function HomeDeadlinesStrip() {
  const { store } = useCoursesStore();
  const studentId = resolveActiveStudentId(store.activeStudentId);
  const allItems = getStudentDeadlineItems(store, studentId);
  const pending = allItems.filter(
    (item) =>
      item.status === "overdue" ||
      item.status === "due-soon" ||
      item.status === "upcoming",
  );
  if (pending.length === 0) return null;

  const overdueCount = pending.filter((i) => i.status === "overdue").length;

  return (
    <section
      data-testid="student-home-deadlines"
      aria-label="Upcoming and overdue deadlines"
      className="space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarClock
            className={`h-5 w-5 ${overdueCount > 0 ? "text-rose-700" : "text-[var(--nl-primary)]"}`}
            aria-hidden="true"
          />
          <h2 className="text-base font-extrabold text-[var(--nl-text-main)]">
            Deadlines &amp; Tasks ({pending.length})
          </h2>
          {overdueCount > 0 ? (
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
              {overdueCount} overdue
            </span>
          ) : null}
        </div>
        <Link
          to="/student/notifications"
          className="text-xs font-bold text-[var(--nl-primary)] hover:underline"
        >
          View all alerts →
        </Link>
      </div>

      <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {pending.slice(0, 6).map((item) => {
          const isOverdue = item.status === "overdue";
          const isDueSoon = item.status === "due-soon";
          return (
            <li key={item.lessonId}>
              <Link
                to="/student/courses/$courseId/lesson"
                params={{ courseId: item.courseId }}
                search={{ lessonId: item.lessonId }}
                className={`flex h-full flex-col justify-between gap-2 rounded-xl border p-3.5 transition ${
                  isOverdue
                    ? "border-rose-200 bg-rose-50/70 hover:border-rose-400"
                    : isDueSoon
                      ? "border-amber-200 bg-amber-50/70 hover:border-amber-400"
                      : "border-[var(--nl-border)] bg-[var(--nl-surface-muted)] hover:border-[var(--nl-primary)]"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold capitalize text-[var(--nl-text-secondary)]">
                      {lessonKindLabel(item.lessonKind)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        isOverdue
                          ? "bg-rose-200 text-rose-950"
                          : isDueSoon
                            ? "bg-amber-200 text-amber-950"
                            : "bg-slate-200 text-slate-800"
                      }`}
                    >
                      {isOverdue
                        ? `Overdue · ${item.dueAt?.slice(0, 10)}`
                        : `Due ${item.dueAt?.slice(0, 10)}`}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-[var(--nl-text-main)]">
                    {item.lessonTitle}
                  </p>
                  <p className="text-xs text-[var(--nl-text-muted)]">
                    {item.courseTitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--nl-primary)]">
                  <span>Open now</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
