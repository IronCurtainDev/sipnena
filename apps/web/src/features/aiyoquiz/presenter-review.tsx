import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Radio,
  RotateCcw,
} from "lucide-react";
import { AiyoColumnChart } from "./column-chart";
import type { LiveMessage } from "./live-socket";
import { AiyoWordCloud } from "./word-cloud-view";

type ReviewMessage = Extract<LiveMessage, { type: "review" }>;

export function AiyoLiveNav({
  review,
  liveIndex,
  total,
  onPrev,
  onNext,
  onAdvance,
  onLive,
}: {
  review: ReviewMessage | null;
  liveIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onAdvance: () => void;
  onLive: () => void;
}) {
  const index = review ? review.index : liveIndex;
  const canPrev = review ? review.canPrev : liveIndex > 0;
  const canNext = review ? review.canNext : true;
  return (
    <nav
      data-testid="aiyoquiz-live-nav"
      className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[var(--as-line)] bg-white px-3 py-2 sm:px-5"
    >
      <button
        type="button"
        data-testid="aiyoquiz-nav-prev"
        disabled={!canPrev}
        onClick={onPrev}
        className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[var(--as-line)] px-3 text-sm font-semibold text-[var(--as-ink)] hover:bg-[var(--as-track)] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Previous
      </button>
      <span
        className={`order-first flex w-full min-w-0 items-center justify-center gap-2 rounded-lg px-2 py-1.5 text-sm font-bold sm:order-none sm:w-auto sm:flex-1 ${
          review ? "bg-amber-50 text-amber-800" : "text-[var(--as-ink)]"
        }`}
      >
        {review ? (
          <RotateCcw className="size-4 shrink-0" aria-hidden />
        ) : (
          <Radio
            className="size-4 shrink-0 text-[var(--as-pink)]"
            aria-hidden
          />
        )}
        <span className="truncate">
          {review ? "Reviewing" : "Question"} {index + 1} of {total}
        </span>
      </span>
      <button
        type="button"
        data-testid="aiyoquiz-nav-next"
        disabled={!canNext}
        onClick={review ? onNext : onAdvance}
        className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-[var(--as-ink)] px-3 text-sm font-semibold text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-35"
      >
        Next
        <ChevronRight className="size-4" aria-hidden />
      </button>
      {review ? (
        <button
          type="button"
          data-testid="aiyoquiz-nav-live"
          onClick={onLive}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[var(--as-pink)] px-3 text-sm font-bold text-white hover:bg-[#e62068]"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to live
        </button>
      ) : null}
    </nav>
  );
}

export function AiyoReviewStage({ review }: { review: ReviewMessage }) {
  const pct =
    review.players > 0
      ? Math.round((review.answered / review.players) * 100)
      : 0;
  const correct =
    review.kind === "mcq" && review.correctIndex !== undefined
      ? review.options[review.correctIndex]
      : undefined;
  return (
    <div
      data-testid="aiyoquiz-review"
      className="aiyo-phase-in flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-8 sm:py-7"
    >
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
          <span>
            Past question review — only you can see this. Students are still on
            the live question.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-500" />
            {review.answered} of {review.players} answered ({pct}%)
          </span>
        </div>
        <p className="mt-5 text-sm font-semibold text-[var(--as-muted)]">
          Quiz question {review.index + 1} of {review.total}
        </p>
        <h1 className="mt-2 text-2xl leading-tight font-semibold text-[var(--as-ink)] sm:text-4xl">
          {review.prompt}
        </h1>
        <div className="mt-6">
          {review.kind === "word_cloud" ? (
            <AiyoWordCloud words={review.words} />
          ) : (
            <AiyoColumnChart
              options={review.options}
              counts={review.counts}
              correctIndex={review.correctIndex}
              testId="aiyoquiz-review-bars"
            />
          )}
        </div>
        {correct ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <p className="text-xs font-bold tracking-wide text-emerald-700 uppercase">
              Correct answer
            </p>
            <p className="mt-1 text-lg font-semibold text-emerald-900">
              {correct}
            </p>
            {review.explanation ? (
              <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                {review.explanation}
              </p>
            ) : null}
          </div>
        ) : review.explanation ? (
          <p className="mt-6 rounded-xl border border-[var(--as-line)] bg-[var(--as-track)] px-4 py-3 text-sm text-[var(--as-ink)]">
            {review.explanation}
          </p>
        ) : null}
      </div>
    </div>
  );
}
