type ColumnChartProps = {
  options: string[];
  counts?: number[];
  correctIndex?: number;
  testId?: string;
};

/** Baseline column chart used on the editor slide and the live results. */
export function AiyoColumnChart({
  options,
  counts,
  correctIndex,
  testId = "aiyoquiz-column-chart",
}: ColumnChartProps) {
  const values = options.map((_, index) => counts?.[index] ?? 0);
  const max = Math.max(1, ...values);
  const live = Boolean(counts);

  return (
    <div
      className="mt-auto flex w-full items-end justify-center gap-4 border-b border-[var(--as-line)] px-2 sm:gap-8"
      data-testid={testId}
    >
      {options.map((label, index) => {
        const count = values[index] ?? 0;
        const height = live ? Math.round((count / max) * 100) : 0;
        const correct = correctIndex === index && live;
        return (
          <div
            key={`${label}-${index}`}
            className="flex w-24 flex-col items-center"
          >
            <span className="mb-2 text-sm text-[var(--as-muted)]">{count}</span>
            <div className="flex h-36 w-full items-end justify-center">
              <div
                className={`w-14 ${correct ? "bg-[var(--as-pink)]" : "bg-[var(--as-pink-soft)]"}`}
                style={{ height: `${height}%` }}
              />
            </div>
            <p className="mt-3 line-clamp-3 text-center text-sm text-[var(--as-ink)]">
              {label.trim() || `Option ${index + 1}`}
            </p>
          </div>
        );
      })}
    </div>
  );
}
