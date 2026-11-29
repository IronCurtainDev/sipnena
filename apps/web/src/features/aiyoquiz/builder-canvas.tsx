import { useState } from "react";
import { Check, Clock, Trophy } from "lucide-react";
import { AiyoMark } from "./aiyo-mark";
import { AiyoColumnChart } from "./column-chart";
import { OPTION_LETTERS, type DraftQuestion } from "./draft-question";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";
import { AiyoWordCloud } from "./word-cloud-view";

const SAMPLE_WORDS = [
  { text: "Sunlight", count: 4 },
  { text: "Water", count: 3 },
  { text: "Soil", count: 2 },
  { text: "Air", count: 2 },
];

type BuilderCanvasProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  question: DraftQuestion;
  slideNumber: number;
  totalSlides: number;
  mode: "question" | "board";
  onChange: (patch: Partial<DraftQuestion>) => void;
};

export function AiyoBuilderCanvas({
  copy,
  studio,
  question,
  slideNumber,
  totalSlides,
  mode,
  onChange,
}: BuilderCanvasProps) {
  const [previewMode, setPreviewMode] = useState<"slide" | "chart">("slide");

  const pointsText = question.fasterAnswers
    ? `${question.minPoints}–${question.maxPoints} pts`
    : `${question.maxPoints} pts`;

  return (
    <section className="flex min-h-0 flex-1 flex-col items-center overflow-auto p-4 sm:p-8">
      <div
        className="flex min-h-[28rem] w-full max-w-4xl flex-1 flex-col rounded-2xl border border-[var(--as-line)] bg-white px-5 py-5 shadow-xs sm:px-9 sm:py-7"
        data-testid="aiyoquiz-builder-canvas"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {mode === "board" ? (
            <span className="text-xs font-bold tracking-wider text-[var(--as-muted)] uppercase">
              {copy.leaderboard}
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--as-track)] px-3 py-1 text-xs font-bold text-[var(--as-ink)]">
                Question {slideNumber} of {totalSlides}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--as-track)] px-2.5 py-1 text-xs font-semibold text-[var(--as-muted)]">
                <Clock className="size-3.5" aria-hidden />
                {question.timeLimitSeconds}s
              </span>
              {question.kind === "mcq" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--as-track)] px-2.5 py-1 text-xs font-semibold text-[var(--as-muted)]">
                  <Trophy className="size-3.5" aria-hidden />
                  {pointsText}
                </span>
              ) : null}
            </div>
          )}

          <div className="flex items-center gap-3">
            {mode === "question" && question.kind === "mcq" ? (
              <div
                role="group"
                aria-label="Slide preview mode"
                className="inline-flex rounded-xl border border-[var(--as-line)] bg-[var(--as-track)] p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={previewMode === "slide"}
                  onClick={() => setPreviewMode("slide")}
                  className={`min-h-8 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    previewMode === "slide"
                      ? "bg-white text-[var(--as-ink)] shadow-xs"
                      : "text-[var(--as-muted)]"
                  }`}
                >
                  {studio.slideView}
                </button>
                <button
                  type="button"
                  aria-pressed={previewMode === "chart"}
                  onClick={() => setPreviewMode("chart")}
                  className={`min-h-8 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    previewMode === "chart"
                      ? "bg-white text-[var(--as-ink)] shadow-xs"
                      : "text-[var(--as-muted)]"
                  }`}
                >
                  {studio.chartView}
                </button>
              </div>
            ) : null}
            <AiyoMark />
          </div>
        </div>

        {mode === "board" ? (
          <BoardPreview />
        ) : (
          <div className="mt-6 flex flex-1 flex-col">
            <textarea
              rows={2}
              maxLength={500}
              aria-label={copy.prompt}
              placeholder="Type your question here…"
              value={question.prompt}
              onChange={(event) => onChange({ prompt: event.target.value })}
              className="w-full resize-none rounded-xl border border-transparent bg-transparent px-3 py-2 text-center text-2xl font-bold leading-snug text-[var(--as-ink)] placeholder:text-[var(--as-muted)]/60 hover:border-[var(--as-line)] focus:border-[var(--as-pink)] focus:bg-[var(--as-stage)]/40 focus:outline-none sm:text-3xl"
            />

            {question.kind === "word_cloud" ? (
              <div className="flex flex-1 items-center justify-center py-4">
                <AiyoWordCloud words={SAMPLE_WORDS} />
              </div>
            ) : previewMode === "chart" ? (
              <div className="mt-8 flex flex-1 flex-col justify-end pb-6">
                <AiyoColumnChart options={chartOptions(question)} />
              </div>
            ) : (
              <div className="mt-6 flex flex-1 flex-col justify-center gap-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {question.options.map((option, index) => {
                    const isCorrect = question.correctIndex === index;
                    const letter = OPTION_LETTERS[index] ?? String(index + 1);
                    const text = option.trim();
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => onChange({ correctIndex: index })}
                        className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                          isCorrect
                            ? "border-[var(--as-green)] bg-emerald-50/70"
                            : "border-[var(--as-line)] bg-white hover:border-[var(--as-muted)]"
                        }`}
                      >
                        <span
                          className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                            isCorrect
                              ? "bg-[var(--as-green)] text-white"
                              : "bg-[var(--as-track)] text-[var(--as-ink)]"
                          }`}
                        >
                          {letter}
                        </span>
                        <span
                          className={`min-w-0 flex-1 break-words text-base font-bold ${
                            text
                              ? "text-[var(--as-ink)]"
                              : "font-medium text-[var(--as-muted)]"
                          }`}
                        >
                          {text || `Option ${letter}`}
                        </span>
                        {isCorrect ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--as-green)] px-2.5 py-0.5 text-xs font-bold text-white">
                            <Check className="size-3.5" aria-hidden />
                            {studio.correctBadge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                {question.explanation.trim() ? (
                  <p className="rounded-xl bg-[var(--as-stage)] px-4 py-2.5 text-sm text-[var(--as-muted)]">
                    <strong className="font-semibold text-[var(--as-ink)]">
                      Explanation:{" "}
                    </strong>
                    {question.explanation.trim()}
                  </p>
                ) : null}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function chartOptions(question: DraftQuestion) {
  const filled = question.options
    .map((option) => option.trim())
    .filter(Boolean);
  return filled.length >= 2 ? filled : ["Option A", "Option B"];
}

function BoardPreview() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-3 px-4 py-10">
      <p className="mb-4 text-center text-sm font-semibold text-[var(--as-muted)]">
        Leaderboard
      </p>
      {[1, 2, 3, 4].map((rank) => (
        <div key={rank} className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-[var(--as-track)] text-xs font-bold text-[var(--as-muted)]">
            {rank}
          </span>
          <div className="h-10 flex-1 rounded-md bg-[var(--as-track)]" />
          <span className="w-10 text-sm text-[var(--as-muted)]">0p</span>
        </div>
      ))}
    </div>
  );
}
