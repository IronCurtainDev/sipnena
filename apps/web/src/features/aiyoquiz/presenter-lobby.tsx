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

  const roamClasses = ["aiyo-roam-a", "aiyo-roam-b", "aiyo-roam-c"];

  return (
    <div
      className="aiyo-phase-in relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 text-center"
      data-testid="aiyoquiz-lobby"
    >
      <div className="relative z-10">
        <h1 className="text-4xl font-semibold text-[var(--as-ink)] sm:text-5xl">
          Quiz question 1 of {Math.max(total, 1)}
        </h1>
        <p className="mt-3 text-lg text-[var(--as-muted)]">{ready}</p>
      </div>
      {players.length > 0 ? (
        <ul className="pointer-events-none absolute inset-0 overflow-hidden">
          {players.map((player, index) => (
            <li
              key={player.userId}
              className={`aiyo-chip-pop absolute flex flex-col items-center gap-1 ${
                roamClasses[index % roamClasses.length]
              }`}
              style={{
                left: `${20 + ((index * 23) % 60)}%`,
                top: `${22 + ((index * 19) % 52)}%`,
                animationDelay: `${(index % 5) * 0.4}s`,
              }}
            >
              <span className="text-5xl drop-shadow-sm sm:text-6xl" aria-hidden>
                {player.avatar ?? "🙂"}
              </span>
              <span className="max-w-[8rem] truncate rounded-full bg-white/85 px-2.5 py-0.5 text-base font-semibold text-[var(--as-green)] shadow-xs">
                {player.displayName}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
