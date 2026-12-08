import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import type { StudentQuizAttemptResult } from "@repo/contracts";
import { ScoreMeter } from "../quiz/score-meter";

interface ApiQuizResultViewProps {
  title: string;
  result: StudentQuizAttemptResult;
  onRetry: () => void;
  onNextLesson: () => void;
}

export function ApiQuizResultView({
  title,
  result,
  onRetry,
  onNextLesson,
}: ApiQuizResultViewProps) {
  const passCount = Math.max(
    1,
    Math.ceil((result.passMark / 100) * Math.max(1, result.total)),
  );
  const pct =
    result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;

  return (
    <section className="space-y-5">
      <div className="space-y-5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <ScoreMeter
            score={result.score}
            total={result.total}
            isPassed={result.isPassed}
            passMark={passCount}
          />
          <div className="min-w-0 flex-1 space-y-1.5 text-center sm:text-left">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--nl-primary)]">
              {result.isPassed ? "Passed" : "Needs more practice"}
            </p>
            <h2 className="text-xl font-bold text-[var(--nl-text-main)] sm:text-2xl">
              {title}
            </h2>
            <p className="text-sm text-[var(--nl-text-secondary)]">
              Scored {result.score} out of {result.total} ({pct}%) · Pass mark{" "}
              {result.passMark}%
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--nl-border)] pt-4">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <button
            type="button"
            onClick={onNextLesson}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-[var(--nl-cream)] hover:bg-[var(--nl-primary-hover)]"
          >
            Continue to next lesson
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul className="space-y-3">
        {result.results.map((item, idx) => (
          <li
            key={item.questionId}
            className={`rounded-2xl border p-4 ${
              item.isCorrect
                ? "border-emerald-200 bg-emerald-50/50"
                : "border-rose-200 bg-rose-50/50"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {item.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
              )}
              <div className="min-w-0 flex-1 space-y-1 text-sm">
                <p className="font-bold text-[var(--nl-text-main)]">
                  {idx + 1}. {item.prompt}
                </p>
                <p className="text-[var(--nl-text-secondary)]">
                  Your answer:{" "}
                  <span className="font-semibold text-[var(--nl-text-main)]">
                    {item.options[item.selected] ?? "No answer"}
                  </span>
                </p>
                {!item.isCorrect ? (
                  <p className="text-emerald-900">
                    Correct answer:{" "}
                    <span className="font-bold">
                      {item.options[item.correctIndex]}
                    </span>
                  </p>
                ) : null}
                {item.explanation ? (
                  <p className="pt-1 text-xs text-[var(--nl-text-secondary)]">
                    {item.explanation}
                  </p>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
