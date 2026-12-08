import { useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  MessageCircle,
  PlayCircle,
  StickyNote,
} from "lucide-react";
import type {
  LearningActivityEvent,
  LearningEventType,
  TrackedDoubtItem,
} from "@repo/contracts";
import { formatDateTime } from "./format-tracking";

type ActivityFilter = "all" | "lessons" | "quizzes" | "assignments" | "qa";

const EVENT_GROUP: Record<LearningEventType, ActivityFilter> = {
  lesson_opened: "lessons",
  video_progress: "lessons",
  lesson_completed: "lessons",
  note_saved: "lessons",
  quiz_submitted: "quizzes",
  assignment_submitted: "assignments",
  assignment_graded: "assignments",
  doubt_asked: "qa",
  doubt_replied: "qa",
};

function EventIcon({ type }: { type: LearningEventType }) {
  if (type === "lesson_completed")
    return <CheckCircle2 className="h-4 w-4 text-emerald-700" />;
  if (type === "quiz_submitted")
    return <ClipboardCheck className="h-4 w-4 text-[var(--nl-primary)]" />;
  if (type === "assignment_submitted" || type === "assignment_graded")
    return <FileText className="h-4 w-4 text-sky-700" />;
  if (type === "doubt_asked" || type === "doubt_replied")
    return <MessageCircle className="h-4 w-4 text-amber-700" />;
  if (type === "note_saved")
    return <StickyNote className="h-4 w-4 text-[var(--nl-primary)]" />;
  if (type === "video_progress")
    return <Clock className="h-4 w-4 text-[var(--nl-primary)]" />;
  return <PlayCircle className="h-4 w-4 text-[var(--nl-text-secondary)]" />;
}

export function TrackedActivityPanel({
  activity,
  showCourseTitle = false,
  emptyText = "No tracked learning activity yet.",
}: {
  activity: LearningActivityEvent[];
  showCourseTitle?: boolean;
  emptyText?: string;
}) {
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const visible =
    filter === "all"
      ? activity
      : activity.filter((ev) => EVENT_GROUP[ev.eventType] === filter);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", `All (${activity.length})`],
            ["lessons", "Lessons & watch"],
            ["quizzes", "Quizzes"],
            ["assignments", "Assignments"],
            ["qa", "Q&A"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`min-h-9 rounded-full px-3 text-xs font-bold transition ${
              filter === id
                ? "bg-[var(--nl-primary)] text-white"
                : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-secondary)] hover:bg-[var(--nl-cream)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center text-sm text-[var(--nl-text-secondary)]">
          {emptyText}
        </p>
      ) : (
        <ol className="divide-y divide-[var(--nl-border)]/70 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)]">
          {visible.map((ev) => (
            <li key={ev.id} className="flex items-start gap-3 px-4 py-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--nl-cream)]">
                <EventIcon type={ev.eventType} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--nl-text-main)]">
                  {ev.summary}
                </p>
                <p className="mt-0.5 text-xs text-[var(--nl-text-muted)]">
                  {showCourseTitle ? `${ev.courseTitle} · ` : ""}
                  {formatDateTime(ev.createdAt)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function TrackedDoubtsPanel({
  doubts,
  showCourseTitle = false,
  emptyText = "No questions asked yet.",
}: {
  doubts: TrackedDoubtItem[];
  showCourseTitle?: boolean;
  emptyText?: string;
}) {
  if (doubts.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center text-sm text-[var(--nl-text-secondary)]">
        {emptyText}
      </p>
    );
  }
  return (
    <ul className="space-y-3">
      {doubts.map((d) => (
        <li
          key={d.id}
          className="space-y-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nl-text-muted)]">
            <span className="font-bold text-[var(--nl-primary)]">
              {showCourseTitle ? d.courseTitle : "Course Q&A"}
            </span>
            <span>{formatDateTime(d.createdAt)}</span>
          </div>
          <p className="text-sm font-semibold text-[var(--nl-text-main)]">
            {d.body}
          </p>
          {d.replyBody ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
              <p className="font-bold">
                Teacher reply · {formatDateTime(d.replyAt)}
              </p>
              <p className="mt-1">{d.replyBody}</p>
            </div>
          ) : (
            <p className="text-xs font-semibold text-amber-800">
              Awaiting teacher reply
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
