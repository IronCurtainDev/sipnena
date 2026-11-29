import { useEffect, useState } from "react";
import { AiyoConfetti } from "./live-confetti";
import { playAiyoSfx } from "./live-sfx";
import type { AiyoBoardRow } from "./live-socket";
import { WinnerHero } from "./presenter-winner-hero";

const TONES = [
  "bg-[var(--as-pink)]/40",
  "bg-[var(--as-black)]/20",
  "bg-[var(--as-pink-soft)]/80",
  "bg-[#cfcfcf]/70",
];

export function AiyoPodium({
  rows,
  last,
  onNext,
}: {
  rows: AiyoBoardRow[];
  last?: boolean;
  onNext?: () => void;
}) {
  const top = rows.slice(0, 10);
  const champ = top.find((row) => row.rank === 1) ?? top[0];
  const maxScore = Math.max(1, ...top.map((row) => row.score));
  const [ready, setReady] = useState(false);
  const [winner, setWinner] = useState(false);
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, [rows]);

  return (
    <div
      className="aiyo-phase-in relative flex w-full flex-1 flex-col overflow-hidden px-4 py-8 sm:px-10"
      data-testid="aiyoquiz-podium"
    >
      <AiyoConfetti key={winner ? "win" : "board"} />
      {winner && champ ? (
        <WinnerHero row={champ} />
      ) : (
        <>
          <p className="relative z-10 mb-6 text-center text-sm text-[var(--as-muted)]">
            {top.length} {top.length === 1 ? "player" : "players"}
          </p>
          <ol className="relative z-10 mx-auto flex w-full max-w-3xl flex-col gap-3">
            {top.map((row, idx) => {
              const width = Math.max(
                16,
                Math.round((row.score / maxScore) * 100),
              );
              const tone = TONES[Math.min(row.rank - 1, TONES.length - 1)];
              return (
                <li
                  key={row.userId}
                  className="aiyo-tile-stagger flex items-center gap-3"
                  style={{ animationDelay: `${idx * 70}ms` }}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--as-track)] text-sm font-semibold text-[var(--as-muted)]">
                    {row.rank}
                  </span>
                  <div className="relative h-12 min-w-0 flex-1 overflow-hidden rounded-md bg-[var(--as-track)]">
                    <div
                      className={`aiyo-bar-fill absolute inset-y-0 left-0 rounded-md ${tone}`}
                      style={{ width: ready ? `${width}%` : "12%" }}
                    />
                    <div className="relative z-10 flex h-full min-w-0 items-center gap-2 px-3 text-[var(--as-ink)]">
                      <span aria-hidden>{row.avatar ?? "🙂"}</span>
                      <span className="truncate font-semibold">
                        {row.displayName}
                      </span>
                    </div>
                  </div>
                  <span className="w-24 shrink-0 text-right text-sm text-[var(--as-muted)]">
                    {row.score}p{" "}
                    <span className="ml-1">+{row.delta ?? 0}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </>
      )}
      <div className="relative z-10 mt-auto flex justify-center pt-10">
        {winner ? (
          <p className="text-sm font-semibold text-[var(--as-pink)]">Winner!</p>
        ) : (
          <button
            type="button"
            data-testid={last ? "aiyoquiz-show-winner" : "aiyoquiz-next"}
            className="min-h-11 rounded-lg border border-[var(--as-line)] bg-white px-6 text-sm font-semibold text-[var(--as-ink)] shadow-sm"
            onClick={() => {
              if (last) {
                setWinner(true);
                playAiyoSfx("cheer");
              } else onNext?.();
            }}
          >
            {last ? "Show Winner" : "Next"}
          </button>
        )}
      </div>
    </div>
  );
}
