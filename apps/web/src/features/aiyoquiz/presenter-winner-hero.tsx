import type { AiyoBoardRow } from "./live-socket";

export function WinnerHero({ row }: { row: AiyoBoardRow }) {
  return (
    <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 text-center">
      <div className="aiyo-winner-pop flex flex-col items-center">
        <span className="text-7xl sm:text-8xl" aria-hidden>
          {row.avatar ?? "🙂"}
        </span>
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.28em] text-[var(--as-pink)]">
          Winner!
        </p>
        <h1
          className="mt-3 max-w-4xl text-5xl font-black leading-tight text-[var(--as-ink)] sm:text-7xl"
          data-testid="aiyoquiz-winner-name"
        >
          {row.displayName}
        </h1>
        <p className="mt-4 text-2xl font-bold text-[var(--as-muted)] sm:text-3xl">
          {row.score} points
        </p>
      </div>
    </div>
  );
}
