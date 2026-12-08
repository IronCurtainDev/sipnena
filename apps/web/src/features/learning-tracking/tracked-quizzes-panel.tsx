import { useState } from "react";
import { CheckCircle2, ChevronDown, XCircle } from "lucide-react";
import type { TrackedQuizAttempt } from "@repo/contracts";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { formatDateTime } from "./format-tracking";

export function TrackedQuizzesPanel({
  attempts,
  showCourseTitle = false,
  emptyText = "No quiz attempts recorded yet.",
}: {
  attempts: TrackedQuizAttempt[];
  showCourseTitle?: boolean;
  emptyText?: string;
}) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  if (attempts.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center text-sm text-[var(--nl-text-secondary)]">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {attempts.map((att, idx) => {
        const key = `${att.quizId}-${att.attemptedAt}-${idx}`;
        const isOpen = expandedKey === key;
        const wrongCount = att.results.filter((r) => !r.isCorrect).length;

        return (
          <article
            key={key}
            className="overflow-hidden rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)]"
          >
            <div className="space-y-2.5 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-sm font-extrabold text-[var(--nl-text-main)]">
                    {att.quizTitle}
                  </h4>
                  <p className="text-xs text-[var(--nl-text-muted)]">
                    {showCourseTitle ? `${att.courseTitle} · ` : ""}
                    {formatDateTime(att.attemptedAt)} · Pass mark {att.passMark}
                    %
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      att.isPassed
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-rose-100 text-rose-900"
                    }`}
                  >
                    {att.isPassed ? "Passed" : "Needs practice"}
                  </span>
                  <span className="rounded-full bg-[var(--nl-olive)] px-3 py-0.5 text-xs font-extrabold tabular-nums text-[var(--nl-primary)]">
                    {att.score}/{att.total} ({att.percent}%)
                  </span>
                </div>
              </div>

              <ProgressBar
                value={att.percent}
                label={`${att.quizTitle} score`}
                barClassName={
                  att.isPassed ? "fill-emerald-600" : "fill-amber-600"
                }
                heightClassName="h-2"
              />

              {att.results.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setExpandedKey(isOpen ? null : key)}
                  aria-expanded={isOpen}
                  className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-[var(--nl-primary)] hover:underline"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {isOpen
                      ? "Hide question breakdown"
                      : `Inspect ${att.results.length} questions${wrongCount > 0 ? ` (${wrongCount} missed)` : " (all correct)"}`}
                  </span>
                </button>
              ) : null}
            </div>

            {isOpen && att.results.length > 0 ? (
              <ul className="space-y-2 border-t border-[var(--nl-border)] bg-[var(--nl-cream)]/40 p-4">
                {att.results.map((q, qIdx) => (
                  <li
                    key={`${q.questionId}-${qIdx}`}
                    className={`rounded-xl border p-3 text-xs ${
                      q.isCorrect
                        ? "border-emerald-200 bg-white"
                        : "border-rose-200 bg-rose-50/70"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {q.isCorrect ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="font-bold text-[var(--nl-text-main)]">
                          {qIdx + 1}. {q.prompt}
                        </p>
                        <p className="text-[var(--nl-text-secondary)]">
                          Student answered:{" "}
                          <span className="font-bold text-[var(--nl-text-main)]">
                            {q.options[q.selected] ?? "No answer"}
                          </span>
                        </p>
                        {!q.isCorrect ? (
                          <p className="text-emerald-900">
                            Correct answer:{" "}
                            <span className="font-bold">
                              {q.options[q.correctIndex]}
                            </span>
                          </p>
                        ) : null}
                        {q.explanation ? (
                          <p className="text-[var(--nl-text-muted)]">
                            {q.explanation}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
