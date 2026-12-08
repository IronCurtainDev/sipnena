import { useState, type FormEvent } from "react";
import { CheckCircle2, FileText, Paperclip } from "lucide-react";
import type { TrackedAssignmentItem } from "@repo/contracts";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { formatDateTime, formatShortDate } from "./format-tracking";

const STATUS_BADGE: Record<
  TrackedAssignmentItem["status"],
  { label: string; cls: string }
> = {
  graded: { label: "Graded", cls: "bg-emerald-100 text-emerald-900" },
  submitted: { label: "Submitted", cls: "bg-sky-100 text-sky-900" },
  overdue: { label: "Overdue", cls: "bg-rose-100 text-rose-900" },
  "due-soon": { label: "Due soon", cls: "bg-amber-100 text-amber-950" },
  upcoming: { label: "Upcoming", cls: "bg-slate-100 text-slate-800" },
  "not-submitted": {
    label: "Not submitted",
    cls: "bg-slate-100 text-slate-700",
  },
};

function InlineGradeForm({
  item,
  onGrade,
}: {
  item: TrackedAssignmentItem;
  onGrade: (
    submissionId: string,
    score: number,
    teacherComment: string,
  ) => Promise<void>;
}) {
  const [score, setScore] = useState(String(item.score ?? ""));
  const [comment, setComment] = useState(item.teacherComment ?? "");
  const [saving, setSaving] = useState(false);

  if (!item.submissionId) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const num = Number(score);
    if (!Number.isFinite(num) || num < 0 || num > item.maxScore) return;
    setSaving(true);
    try {
      await onGrade(item.submissionId!, Math.round(num), comment.trim());
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void submit(e)}
      className="mt-3 space-y-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)]/60 p-3"
    >
      <p className="text-xs font-bold text-[var(--nl-primary)]">
        {item.gradedAt ? "Update grade & feedback" : "Grade submission"}
      </p>
      <div className="flex flex-wrap gap-2">
        <label className="flex items-center gap-1.5 text-xs font-bold">
          <span>Score</span>
          <input
            type="number"
            min={0}
            max={item.maxScore}
            required
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className="h-10 w-20 rounded-lg border border-[var(--nl-border)] bg-white px-2.5 text-sm font-bold tabular-nums"
          />
          <span className="text-[var(--nl-text-muted)]">/ {item.maxScore}</span>
        </label>
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add teacher feedback for student & parent…"
          className="h-10 min-w-[12rem] flex-1 rounded-lg border border-[var(--nl-border)] bg-white px-3 text-xs font-medium"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--nl-primary)] px-3.5 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {saving ? "Saving…" : "Save grade"}
        </button>
      </div>
    </form>
  );
}

export function TrackedAssignmentsPanel({
  assignments,
  showCourseTitle = false,
  onGrade,
  emptyText = "No assignments in this view yet.",
}: {
  assignments: TrackedAssignmentItem[];
  showCourseTitle?: boolean;
  onGrade?: (
    submissionId: string,
    score: number,
    teacherComment: string,
  ) => Promise<void>;
  emptyText?: string;
}) {
  if (assignments.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center text-sm text-[var(--nl-text-secondary)]">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {assignments.map((item) => {
        const badge = STATUS_BADGE[item.status];
        const pct =
          item.score !== null && item.maxScore > 0
            ? Math.round((item.score / item.maxScore) * 100)
            : null;
        return (
          <article
            key={`${item.courseId}-${item.lessonId}`}
            className="space-y-2.5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="flex items-center gap-2 text-sm font-extrabold text-[var(--nl-text-main)]">
                  <FileText
                    className="h-4 w-4 shrink-0 text-[var(--nl-primary)]"
                    aria-hidden="true"
                  />
                  <span>{item.lessonTitle}</span>
                </h4>
                <p className="mt-0.5 text-xs text-[var(--nl-text-muted)]">
                  {showCourseTitle ? `${item.courseTitle} · ` : ""}
                  {item.dueAt
                    ? `Due ${formatShortDate(item.dueAt)}`
                    : "No due date"}
                  {item.submittedAt
                    ? ` · Submitted ${formatDateTime(item.submittedAt)}`
                    : ""}
                  {item.isLate ? " · Late" : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}
                >
                  {badge.label}
                </span>
                {item.score !== null ? (
                  <span className="rounded-full bg-[var(--nl-olive)] px-3 py-0.5 text-xs font-extrabold tabular-nums text-[var(--nl-primary)]">
                    {item.score}/{item.maxScore}
                  </span>
                ) : (
                  <span className="text-xs font-semibold tabular-nums text-[var(--nl-text-muted)]">
                    Max {item.maxScore}
                  </span>
                )}
              </div>
            </div>

            {pct !== null ? (
              <ProgressBar
                value={pct}
                label={`${item.lessonTitle} score`}
                heightClassName="h-2"
              />
            ) : null}

            {item.text ? (
              <div className="rounded-xl border border-[var(--nl-border)]/70 bg-[var(--nl-cream)]/40 p-3 text-xs leading-relaxed text-[var(--nl-text-main)]">
                <p className="mb-1 font-bold text-[var(--nl-text-secondary)]">
                  Student submission
                </p>
                <p className="whitespace-pre-wrap">{item.text}</p>
              </div>
            ) : null}

            {item.photoLabel ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nl-primary)]">
                <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                Attachment: {item.photoLabel}
              </p>
            ) : null}

            {item.teacherComment ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950">
                <span className="font-bold">Teacher comment: </span>
                {item.teacherComment}
              </p>
            ) : null}

            {onGrade && item.submissionId ? (
              <InlineGradeForm item={item} onGrade={onGrade} />
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
