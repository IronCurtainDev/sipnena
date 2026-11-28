import { useEffect, useRef } from "react";
import { playAiyoSfx } from "./live-sfx";

export function AiyoPresenterLobby({
  total,
  players,
}: {
  total: number;
  players: Array<{ userId: string; displayName: string; avatar?: string }>;
}) {
  const prevCount = useRef(players.length);

  useEffect(() => {
    if (players.length > prevCount.current) playAiyoSfx("join");
    prevCount.current = players.length;
  }, [players.length]);

  const ready =
    players.length === 0
      ? "Waiting for players to join..."
      : players.length === 1
        ? "1 player ready"
        : `${players.length} players ready`;

  return (
    <div
      className="aiyo-phase-in flex flex-1 flex-col items-center justify-center px-6 text-center"
      data-testid="aiyoquiz-lobby"
    >
      <h1 className="text-4xl font-semibold text-[var(--as-ink)] sm:text-5xl">
        Quiz question 1 of {Math.max(total, 1)}
      </h1>
      <p className="mt-3 text-lg text-[var(--as-muted)]">{ready}</p>
      {players.length > 0 ? (
        <ul className="mt-12 flex max-w-4xl flex-wrap justify-center gap-8">
          {players.map((player, index) => (
            <li
              key={player.userId}
              className="aiyo-chip-pop flex flex-col items-center gap-2"
            >
              <span
                className="aiyo-float text-5xl"
                style={{ animationDelay: `${index * 0.2}s` }}
                aria-hidden
              >
                {player.avatar ?? "🙂"}
              </span>
              <span className="max-w-[8rem] truncate text-lg font-semibold text-[var(--as-green)]">
                {player.displayName}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
