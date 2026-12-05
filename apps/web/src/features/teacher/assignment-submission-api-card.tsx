import { useState } from "react";
import { CheckCircle2, Eye } from "lucide-react";
import type { Course, CourseAssignmentSubmission } from "@repo/contracts";
import { formatGrade } from "@/lib/i18n-common";
import type { AssignCopy } from "./assignment-copy";

interface AssignmentSubmissionApiCardProps {
  sub: CourseAssignmentSubmission;
  course: Course;
  t: AssignCopy;
  onGrade: (
    submissionId: string,
    score: number,
    teacherComment: string,
  ) => Promise<void>;
  onSaved: () => void;
}

export function AssignmentSubmissionApiCard({
  sub,
  course,
  t,
  onGrade,
  onSaved,
}: AssignmentSubmissionApiCardProps) {
  const [open, setOpen] = useState(false);
  const maxScore = sub.maxScore;
  const [score, setScore] = useState(
    sub.score !== null ? String(sub.score) : "8",
  );
  const [comment, setComment] = useState(sub.teacherComment ?? "");
  const [busy, setBusy] = useState(false);

  return (
    <article className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[var(--sn-primary)]">
            {sub.studentName}
          </h2>
          <p className="text-sm text-[var(--sn-text-muted)]">
            {formatGrade("en", course.grade)} · {course.title} · {sub.lessonId}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {sub.gradedAt ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.graded} ({sub.score ?? 0}/{maxScore})
            </span>
          ) : (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">
              {t.needsReview}
            </span>
          )}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{open ? t.hideReviewBtn : t.reviewBtn}</span>
          </button>
        </div>
      </div>

      {open ? (
        <div className="space-y-3 border-t border-[var(--sn-border)] pt-3">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--sn-text-muted)]">
              {t.studentWorkLabel} ·{" "}
              {new Date(sub.submittedAt).toLocaleDateString("en-LK")}
            </p>
            {sub.text ? (
              <p className="rounded-xl bg-[var(--sn-surface-muted)] p-3 text-base text-[var(--sn-text-main)]">
                {sub.text}
              </p>
            ) : null}
            {sub.photoLabel ? (
              <p className="text-sm text-[var(--sn-text-secondary)]">
                Attachment: {sub.photoLabel}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-12 sm:items-end">
            <label className="space-y-1 text-sm font-bold sm:col-span-2">
              <span>
                {t.scoreLabel} (/ {maxScore})
              </span>
              <input
                type="number"
                min={0}
                max={maxScore}
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] px-3 text-base"
              />
            </label>
            <label className="space-y-1 text-sm font-bold sm:col-span-7">
              <span>{t.feedbackLabel}</span>
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t.feedbackPlaceholder}
                className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] px-3 text-base"
              />
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                void (async () => {
                  setBusy(true);
                  try {
                    await onGrade(
                      sub.id,
                      Math.min(maxScore, Math.max(0, Number(score) || 0)),
                      comment,
                    );
                    onSaved();
                  } finally {
                    setBusy(false);
                  }
                })();
              }}
              className="min-h-11 rounded-xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white disabled:opacity-50 sm:col-span-3"
            >
              {t.saveGradeBtn}
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
