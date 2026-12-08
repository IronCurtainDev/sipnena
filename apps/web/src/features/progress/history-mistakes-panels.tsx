import { CheckCircle2, RotateCcw, TrendingUp } from "lucide-react";
import { formatSubject } from "@/lib/i18n-common";
import type { MistakeBankQuestion, QuizHistoryItem } from "./mock-data";
import type { ProgressCopy } from "./strings";

export function ProgressHistoryPanel({
  copy,
  items,
}: {
  copy: ProgressCopy;
  items: QuizHistoryItem[];
}) {
  return (
    <section className="space-y-3 rounded-3xl border border-[var(--nl-border)] bg-white p-5 shadow-xs">
      <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
        <TrendingUp className="h-5 w-5 text-[var(--nl-primary)]" />
        <span>{copy.historyHeading}</span>
      </h2>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface-muted)] p-4 text-sm text-[var(--nl-text-secondary)]">
          {copy.emptyHistory}
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3.5"
            >
              <div>
                <span className="rounded-full bg-[var(--nl-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-primary)]">
                  {formatSubject("en", item.subject)} • {item.date}
                </span>
                <p className="mt-1 text-sm font-extrabold text-[var(--nl-text-main)]">
                  {item.title}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-emerald-700">
                  {item.trend}
                </span>
                <span className="rounded-xl bg-[var(--nl-surface-selected)] px-3 py-1.5 text-xs font-black text-[var(--nl-primary)]">
                  {item.score} ({item.pct}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function ProgressMistakesPanel({
  copy,
  items,
  retryMode,
  retryAnswers,
  retrySubmitted,
  retryCorrect,
  onStartRetry,
  onSelectAnswer,
  onCheckRetry,
}: {
  copy: ProgressCopy;
  items: MistakeBankQuestion[];
  retryMode: boolean;
  retryAnswers: Record<string, number>;
  retrySubmitted: boolean;
  retryCorrect: number;
  onStartRetry: () => void;
  onSelectAnswer: (id: string, idx: number) => void;
  onCheckRetry: () => void;
}) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-amber-200 bg-amber-50/70 p-5">
        <div>
          <h2 className="text-lg font-extrabold text-amber-950">
            {copy.mistakesHeading}
          </h2>
          <p className="text-xs text-amber-900">{copy.mistakesSub}</p>
        </div>
        {items.length > 0 ? (
          <button
            type="button"
            onClick={onStartRetry}
            className="inline-flex items-center gap-2 rounded-2xl bg-[var(--nl-primary)] px-5 py-2.5 text-xs font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{copy.retryWrongBtn}</span>
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-white p-5 text-sm text-[var(--nl-text-secondary)]">
          {copy.emptyMistakes}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((q) => {
            const chosen = retryAnswers[q.id];
            const opts = q.options;
            return (
              <article
                key={q.id}
                className="rounded-3xl border border-[var(--nl-border)] bg-white p-5 shadow-xs"
              >
                <span className="rounded-full bg-[var(--nl-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-primary)]">
                  {formatSubject("en", q.subject)} • {q.source}
                </span>
                <h3 className="mt-2 text-sm font-extrabold text-[var(--nl-text-main)]">
                  {q.prompt}
                </h3>

                {retryMode ? (
                  <div className="mt-3 space-y-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {opts.map((opt, idx) => {
                        const selected = chosen === idx;
                        const isRight =
                          retrySubmitted && idx === q.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              !retrySubmitted && onSelectAnswer(q.id, idx)
                            }
                            className={`rounded-xl border px-3 py-2 text-left text-xs font-bold ${
                              isRight
                                ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                                : selected
                                  ? "border-2 border-[var(--nl-primary)] bg-[var(--nl-surface-selected)]"
                                  : "border-slate-200 bg-white"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {retrySubmitted && (
                      <p className="rounded-xl bg-emerald-50 p-2.5 text-xs text-emerald-900">
                        {q.explanation}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 space-y-1.5 text-xs">
                    <p className="font-semibold text-rose-700">
                      {copy.previousAnswerPrefix} {q.wrongAnswer}
                    </p>
                    <p className="flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {copy.correctAnswerPrefix} {opts[q.correctIndex]}
                      </span>
                    </p>
                    <p className="text-[var(--nl-text-secondary)]">
                      {q.explanation}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {retryMode && items.length > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-[var(--nl-border)] bg-white p-4">
          {retrySubmitted ? (
            <p className="text-sm font-extrabold text-emerald-800">
              {copy.retryScorePrefix} {retryCorrect} / {items.length}
            </p>
          ) : (
            <p className="text-xs text-[var(--nl-text-muted)]">
              {copy.selectOptionHint}
            </p>
          )}
          <button
            type="button"
            onClick={onCheckRetry}
            className="rounded-xl bg-[var(--nl-primary)] px-5 py-2.5 text-xs font-bold text-white"
          >
            {copy.checkRetryBtn}
          </button>
        </div>
      )}
    </section>
  );
}
