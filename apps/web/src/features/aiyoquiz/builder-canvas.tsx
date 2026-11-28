import { AiyoMark } from "./aiyo-mark";
import { AiyoColumnChart } from "./column-chart";
import type { DraftQuestion } from "./draft-question";
import { AiyoWordCloud } from "./word-cloud-view";

const SAMPLE_WORDS = [
  { text: "Sunlight", count: 4 },
  { text: "Water", count: 3 },
  { text: "Soil", count: 2 },
  { text: "Air", count: 2 },
];

type BuilderCanvasProps = {
  question: DraftQuestion;
  mode: "question" | "board";
};

export function AiyoBuilderCanvas({ question, mode }: BuilderCanvasProps) {
  const prompt = question.prompt.trim() || "Type your question here…";
  return (
    <section className="flex min-h-0 flex-1 flex-col items-center overflow-auto p-4 sm:p-8">
      <div
        className="flex min-h-[28rem] w-full max-w-4xl flex-1 flex-col rounded-sm bg-white px-6 py-5 shadow-sm sm:px-10"
        data-testid="aiyoquiz-builder-canvas"
      >
        <div className="flex justify-end">
          <AiyoMark />
        </div>
        {mode === "board" ? (
          <BoardPreview />
        ) : question.kind === "word_cloud" ? (
          <div className="flex flex-1 flex-col">
            <h2 className="mt-8 text-center text-3xl font-semibold text-[var(--as-ink)] sm:text-4xl">
              {prompt}
            </h2>
            <div className="flex flex-1 items-center justify-center">
              <AiyoWordCloud words={SAMPLE_WORDS} />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col">
            <h2 className="mt-6 text-center text-3xl font-semibold text-[var(--as-ink)] sm:text-4xl">
              {prompt}
            </h2>
            <div className="mt-10 flex flex-1 flex-col justify-end pb-8">
              <AiyoColumnChart options={chartOptions(question)} />
            </div>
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
  return filled.length >= 2 ? filled : ["Option 1", "Option 2"];
}

function BoardPreview() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-3 px-4 py-10">
      <p className="mb-4 text-center text-sm text-[var(--as-muted)]">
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
