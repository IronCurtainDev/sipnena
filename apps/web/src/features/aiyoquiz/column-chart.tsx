import { Check } from "lucide-react";
import { useEffect, useState } from "react";

type ColumnChartProps = {
  options: string[];
  counts?: number[];
  correctIndex?: number;
  testId?: string;
};

const LETTERS = ["A", "B", "C", "D"];

/** Classroom-readable results rows; also used on the editor slide preview. */
export function AiyoColumnChart({
  options,
  counts,
  correctIndex,
  testId = "aiyoquiz-column-chart",
}: ColumnChartProps) {
  const values = options.map((_, index) => counts?.[index] ?? 0);
  const max = Math.max(1, ...values);
  const live = Boolean(counts);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!live) return;
    let innerId: number | undefined;
    const outerId = window.requestAnimationFrame(() => {
      setReady(false);
      innerId = window.requestAnimationFrame(() => setReady(true));
    });
    return () => {
      window.cancelAnimationFrame(outerId);
      if (innerId !== undefined) window.cancelAnimationFrame(innerId);
    };
  }, [live, counts]);

  return (
    <ol
      className="mx-auto flex w-full max-w-5xl flex-col gap-4 sm:gap-5"
      data-testid={testId}
    >
      {options.map((label, index) => {
        const count = values[index] ?? 0;
        const width = live ? Math.max(8, Math.round((count / max) * 100)) : 0;
        const correct = correctIndex === index && live;
        const letter = LETTERS[index] ?? String(index + 1);
        const text = label.trim() || `Option ${index + 1}`;
        return (
          <li
            key={`${label}-${index}`}
            className="flex items-center gap-3 sm:gap-4"
          >
            <span
              className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-xl font-black sm:size-14 sm:text-2xl ${
                correct
                  ? "bg-[var(--as-pink)] text-white"
                  : "bg-[var(--as-track)] text-[var(--as-ink)]"
              }`}
            >
              {letter}
            </span>
            <div className="relative min-h-14 min-w-0 flex-1 overflow-hidden rounded-2xl bg-[var(--as-track)] sm:min-h-16">
              <div
                className={`aiyo-bar-fill absolute inset-y-0 left-0 rounded-2xl ${
                  correct ? "bg-[var(--as-pink)]/45" : "bg-[var(--as-black)]/15"
                }`}
                style={{ width: ready ? `${width}%` : "0%" }}
              />
              <div className="relative z-10 flex h-full min-h-14 items-center gap-3 px-4 sm:min-h-16 sm:px-5">
                <p className="min-w-0 flex-1 text-xl font-bold leading-snug text-[var(--as-ink)] sm:text-2xl lg:text-3xl">
                  {text}
                </p>
                {correct ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--as-pink)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white sm:text-sm">
                    <Check className="size-4" aria-hidden />
                    Correct
                  </span>
                ) : null}
              </div>
            </div>
            {live ? (
              <span className="w-12 shrink-0 text-right text-2xl font-black text-[var(--as-ink)] sm:w-16 sm:text-3xl">
                {count}
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
