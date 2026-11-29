import { Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { AiyoConfetti } from "./live-confetti";
import { playAiyoSfx } from "./live-sfx";
import type { AiyoBoardRow } from "./live-socket";
import type { AiyoCopy } from "./strings";

export function PlayerRank({
  copy,
  mine,
  rows,
  playerKey,
}: {
  copy: AiyoCopy;
  mine?: AiyoBoardRow;
  rows: AiyoBoardRow[];
  playerKey: string;
}) {
  const top = rows.slice(0, 8);
  const maxScore = Math.max(1, ...top.map((row) => row.score));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    playAiyoSfx("podium");
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, [rows]);

  return (
    <div className="aiyo-phase-in relative space-y-5 overflow-hidden">
      <AiyoConfetti />
      {mine ? (
        <div
          className="aiyo-podium-bounce relative z-10 rounded-[2rem] bg-[var(--as-pink)] px-6 py-8 text-center text-white"
          data-testid="aiyoquiz-your-rank"
        >
          <Trophy
            className="aiyo-celebrate-bounce mx-auto size-8 text-white"
            aria-hidden
          />
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] opacity-80">
            {copy.leaderboard}
          </p>
          <p className="mt-2 text-4xl font-black">
            {copy.yourRank} #{mine.rank}
          </p>
          <p className="mt-1 text-xl font-bold">
            {mine.score} {copy.points}
          </p>
        </div>
      ) : (
        <h1 className="relative z-10 text-2xl font-extrabold">
          {copy.leaderboard}
        </h1>
      )}
      <ul className="relative z-10 space-y-2">
        {top.map((row) => {
          const width = Math.max(20, Math.round((row.score / maxScore) * 100));
          const mineRow = row.userId === playerKey;
          return (
            <li key={row.userId} className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--as-track)] text-xs font-bold text-[var(--as-muted)]">
                {row.rank}
              </span>
              <div className="relative h-11 min-w-0 flex-1 overflow-hidden rounded-md bg-[var(--as-track)]">
                <div
                  className={`aiyo-bar-fill absolute inset-y-0 left-0 rounded-md ${
                    row.rank === 1
                      ? "bg-[var(--as-pink)]/35"
                      : "bg-[var(--as-black)]/20"
                  }`}
                  style={{ width: ready ? `${width}%` : "14%" }}
                />
                <div className="relative z-10 flex h-full min-w-0 items-center gap-1 px-3 text-[var(--as-ink)]">
                  <span className="truncate text-sm font-semibold">
                    {row.avatar ? `${row.avatar} ` : ""}
                    {row.displayName}
                    {mineRow ? ` · ${copy.you}` : ""}
                  </span>
                </div>
              </div>
              <span className="w-16 shrink-0 text-right text-xs text-[var(--as-muted)]">
                {row.score}p +{row.delta ?? 0}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
