import type { AiyoReportQuestion } from "@repo/contracts";
import { CheckCircle2, Lightbulb, MessageSquareText } from "lucide-react";
import type { AiyoStudioCopy } from "./studio-strings";

export function AiyoReportQuestionCard({
  question,
  studio,
}: {
  question: AiyoReportQuestion;
  studio: AiyoStudioCopy;
}) {
  const answered = Math.max(0, question.answered);
  const correctCount =
    question.kind === "mcq" ? (question.counts[question.correctIndex] ?? 0) : 0;
  const correctPct = answered ? Math.round((correctCount / answered) * 100) : 0;
  const needsReview =
    question.kind === "mcq" && answered > 0 && correctPct < 50;
  const maxCount = Math.max(1, ...question.counts);
  const correctOption =
    question.kind === "mcq" ? question.options[question.correctIndex] : "";

  return (
    <li
      className="overflow-hidden rounded-2xl border border-[var(--as-line)] bg-white shadow-[0_1px_2px_rgba(26,26,26,0.04)]"
      data-testid={`aiyoquiz-report-question-${question.index}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--as-line)] bg-[var(--as-stage)]/60 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wide text-[var(--as-muted)] uppercase">
            Question {question.index + 1}
          </p>
          <h3 className="mt-1 text-base leading-snug font-extrabold text-[var(--as-ink)] sm:text-lg">
            {question.prompt}
          </h3>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {needsReview ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
              <Lightbulb className="size-3.5" aria-hidden />
              {studio.reportNeedsReview}
            </span>
          ) : null}
          <span className="rounded-full border border-[var(--as-line)] bg-white px-2.5 py-1 text-xs font-bold text-[var(--as-ink)]">
            {answered} of {question.players} {studio.reportAnswered}
          </span>
        </div>
      </div>

      <div className="space-y-4 px-4 py-4 sm:px-5">
        {question.kind === "word_cloud" ? (
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--as-muted)] uppercase">
              <MessageSquareText className="size-3.5" aria-hidden />
              {studio.reportWordCloud}
            </p>
            {question.words.length ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {question.words.map((word) => (
                  <li
                    key={word.text}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--as-line)] bg-[var(--as-pink-soft)]/35 px-3 py-1 text-sm font-bold text-[var(--as-ink)]"
                  >
                    {word.text}
                    <span className="rounded-full bg-white px-1.5 text-xs text-[var(--as-pink)]">
                      {word.count}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-[var(--as-muted)]">
                {studio.reportNoWords}
              </p>
            )}
          </div>
        ) : (
          <ul className="space-y-2">
            {question.options.map((option, optionIndex) => {
              const count = question.counts[optionIndex] ?? 0;
              const pct = answered ? Math.round((count / answered) * 100) : 0;
              const correct = optionIndex === question.correctIndex;
              return (
                <li
                  key={optionIndex}
                  data-testid={`aiyoquiz-report-option-${question.index}-${optionIndex}`}
                  className={`relative overflow-hidden rounded-xl border px-3 py-2 ${
                    correct
                      ? "border-emerald-300 bg-emerald-50/70"
                      : "border-[var(--as-line)] bg-white"
                  }`}
                >
                  <div
                    aria-hidden
                    className={`absolute inset-y-0 left-0 ${
                      correct
                        ? "bg-emerald-200/50"
                        : "bg-[var(--as-pink-soft)]/40"
                    }`}
                    style={{
                      width: `${Math.round((count / maxCount) * 100)}%`,
                    }}
                  />
                  <div className="relative flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                          correct
                            ? "bg-emerald-600 text-white"
                            : "bg-[var(--as-track)] text-[var(--as-ink)]"
                        }`}
                      >
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span className="truncate text-sm font-semibold text-[var(--as-ink)]">
                        {option}
                      </span>
                      {correct ? (
                        <CheckCircle2
                          className="size-4 shrink-0 text-emerald-600"
                          aria-label={studio.reportCorrectAnswer}
                        />
                      ) : null}
                    </span>
                    <span className="shrink-0 text-sm font-bold text-[var(--as-ink)]">
                      {count}
                      <span className="ml-1.5 text-xs font-semibold text-[var(--as-muted)]">
                        {pct}%
                      </span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-wrap items-start justify-between gap-2 rounded-xl bg-[var(--as-stage)]/70 px-3 py-2">
          <p className="text-sm text-[var(--as-muted)]">
            <span className="font-bold text-[var(--as-ink)]">
              {studio.reportCorrectAnswer}:
            </span>{" "}
            {correctOption || "—"}
          </p>
          {question.kind === "mcq" ? (
            <p className="text-xs font-bold text-emerald-700">
              {correctPct}% correct
            </p>
          ) : null}
        </div>
        {question.explanation ? (
          <p className="rounded-xl border border-[var(--as-line)] px-3 py-2 text-sm leading-relaxed text-[var(--as-muted)]">
            {question.explanation}
          </p>
        ) : null}
      </div>
    </li>
  );
}
