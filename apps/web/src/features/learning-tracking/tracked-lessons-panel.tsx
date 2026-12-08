import {
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  FileText,
  FlaskConical,
  PlayCircle,
  StickyNote,
} from "lucide-react";
import type { TrackedLessonItem } from "@repo/contracts";
import {
  formatDateTime,
  formatShortDate,
  formatStudyDuration,
} from "./format-tracking";

function LessonIcon({ kind }: { kind: TrackedLessonItem["kind"] }) {
  if (kind === "quiz") return <ClipboardCheck className="h-4 w-4" />;
  if (kind === "assignment") return <FileText className="h-4 w-4" />;
  if (kind === "reading" || kind === "pdf")
    return <BookOpen className="h-4 w-4" />;
  if (kind === "lab") return <FlaskConical className="h-4 w-4" />;
  return <PlayCircle className="h-4 w-4" />;
}

function StatusPill({ status }: { status: TrackedLessonItem["status"] }) {
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === "in-progress") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        In progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
      <Circle className="h-3 w-3" aria-hidden="true" />
      Not started
    </span>
  );
}

export function TrackedLessonsPanel({
  lessons,
  emptyText = "No lessons recorded yet.",
}: {
  lessons: TrackedLessonItem[];
  emptyText?: string;
}) {
  if (lessons.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center text-sm text-[var(--nl-text-secondary)]">
        {emptyText}
      </p>
    );
  }

  const grouped = new Map<
    string,
    { title: string; items: TrackedLessonItem[] }
  >();
  for (const lesson of lessons) {
    const existing = grouped.get(lesson.unitId) ?? {
      title: lesson.unitTitle,
      items: [],
    };
    existing.items.push(lesson);
    grouped.set(lesson.unitId, existing);
  }

  return (
    <div className="space-y-4">
      {[...grouped.entries()].map(([unitId, group]) => {
        const doneCount = group.items.filter(
          (i) => i.status === "completed",
        ).length;
        return (
          <section
            key={unitId}
            className="overflow-hidden rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nl-border)] bg-[var(--nl-cream)]/60 px-4 py-3">
              <h4 className="text-sm font-extrabold text-[var(--nl-text-main)]">
                {group.title}
              </h4>
              <span className="text-xs font-bold tabular-nums text-[var(--nl-primary)]">
                {doneCount}/{group.items.length} completed
              </span>
            </div>
            <ul className="divide-y divide-[var(--nl-border)]/70">
              {group.items.map((item) => (
                <li
                  key={item.lessonId}
                  className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--nl-olive)] text-[var(--nl-primary)]">
                      <LessonIcon kind={item.kind} />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-[var(--nl-text-main)]">
                          {item.title}
                        </p>
                        <StatusPill status={item.status} />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--nl-text-muted)]">
                        <span className="capitalize">{item.kind}</span>
                        {item.durationMin ? (
                          <span className="tabular-nums">
                            Est. {item.durationMin}m
                          </span>
                        ) : null}
                        {item.watchedSec > 0 ? (
                          <span className="font-semibold tabular-nums text-[var(--nl-primary)]">
                            Watched {formatStudyDuration(item.watchedSec)}
                            {item.kind === "video" && item.watchedPercent > 0
                              ? ` (${item.watchedPercent}% covered)`
                              : ""}
                          </span>
                        ) : null}
                        {item.viewCount > 0 ? (
                          <span className="tabular-nums">
                            Opened {item.viewCount}×
                          </span>
                        ) : null}
                        {item.dueAt ? (
                          <span>Due {formatShortDate(item.dueAt)}</span>
                        ) : null}
                        {item.completedAt ? (
                          <span>
                            Finished {formatDateTime(item.completedAt)}
                          </span>
                        ) : item.updatedAt ? (
                          <span>
                            Last seen {formatDateTime(item.updatedAt)}
                          </span>
                        ) : null}
                      </div>
                      {item.studentNotes ? (
                        <p className="mt-1 inline-flex items-start gap-1.5 rounded-lg bg-[var(--nl-cream)] px-2.5 py-1.5 text-xs text-[var(--nl-text-secondary)]">
                          <StickyNote
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--nl-primary)]"
                            aria-hidden="true"
                          />
                          <span className="line-clamp-2">
                            Note: {item.studentNotes}
                          </span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 pl-11 sm:pl-0">
                    {item.bestQuizScore !== null &&
                    item.bestQuizTotal !== null ? (
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                          item.bestQuizPassed
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-amber-100 text-amber-950"
                        }`}
                      >
                        Best quiz {item.bestQuizScore}/{item.bestQuizTotal} (
                        {item.quizAttemptsCount} try
                        {item.quizAttemptsCount === 1 ? "" : "s"})
                      </span>
                    ) : null}
                    {item.submissionStatus ? (
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                          item.submissionStatus === "graded"
                            ? "bg-emerald-100 text-emerald-900"
                            : item.submissionStatus === "submitted"
                              ? "bg-sky-100 text-sky-900"
                              : item.submissionStatus === "overdue"
                                ? "bg-rose-100 text-rose-900"
                                : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.submissionStatus === "graded" &&
                        item.submissionScore !== null
                          ? `Score ${item.submissionScore}/${item.submissionMaxScore ?? 100}`
                          : item.submissionStatus.replace("-", " ")}
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
