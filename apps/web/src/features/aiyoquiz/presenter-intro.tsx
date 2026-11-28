import { Timer } from "lucide-react";

export function AiyoFastIntro({
  index,
  total,
}: {
  index: number;
  total: number;
}) {
  return (
    <div
      className="aiyo-phase-in flex flex-1 flex-col items-center justify-center px-6 text-center"
      data-testid="aiyoquiz-fast-intro"
    >
      <p className="text-3xl font-semibold text-[var(--as-ink)] sm:text-4xl">
        Quiz question {index + 1} of {total}
      </p>
      <p className="mt-4 max-w-3xl text-2xl text-[var(--as-ink)] sm:text-3xl">
        This question rewards more points for fast answers
      </p>
      <Timer className="mt-10 size-16 text-[var(--as-ink)]" aria-hidden />
    </div>
  );
}
