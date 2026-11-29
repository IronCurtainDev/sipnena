import { useEffect, useRef, useState } from "react";
import { playAiyoSfx } from "./live-sfx";
import { aiyoJoinUrl, LobbyQr } from "./present-join-bar";

export function AiyoPresenterLobby({
  joinCode,
  players,
}: {
  joinCode: string;
  players: Array<{ userId: string; displayName: string; avatar?: string }>;
}) {
  const prevCount = useRef(players.length);
  const joinUrl = aiyoJoinUrl(joinCode);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (players.length > prevCount.current) playAiyoSfx("join");
    prevCount.current = players.length;
  }, [players.length]);

  const copyLink = () => {
    void navigator.clipboard.writeText(joinUrl).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  const ready =
    players.length === 0
      ? "Waiting for players to join…"
      : players.length === 1
        ? "1 player ready"
        : `${players.length} players ready`;

  const roamClasses = ["aiyo-roam-a", "aiyo-roam-b", "aiyo-roam-c"];

  return (
    <div
      className="aiyo-phase-in relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 text-center"
      data-testid="aiyoquiz-lobby"
    >
      {/* Full-screen join code splash */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--as-muted)]">
          Go to{" "}
          <button
            type="button"
            onClick={copyLink}
            className="underline underline-offset-2 hover:text-[var(--as-ink)]"
          >
            {copied
              ? "Link copied!"
              : joinUrl.replace(/^https?:\/\//, "")}
          </button>
        </p>

        {/* Giant join code */}
        <div className="flex flex-col items-center gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--as-muted)]">
            Join code
          </p>
          <span
            className="rounded-2xl border-4 border-[var(--as-pink)] bg-[var(--as-pink-soft)] px-8 py-4 font-mono text-7xl font-black tracking-[0.18em] text-[var(--as-pink)] sm:text-8xl lg:text-9xl"
            data-testid="aiyoquiz-join-code"
          >
            {joinCode}
          </span>
          <p
            data-testid="aiyoquiz-host-joined-count"
            className="mt-1 inline-flex items-center rounded-full bg-[var(--as-track)] px-3 py-1 text-sm font-semibold text-[var(--as-ink)]"
          >
            {players.length === 1
              ? "1 student joined"
              : `${players.length} students joined`}
          </p>
        </div>

        {/* QR code */}
        <div className="rounded-2xl border border-[var(--as-line)] bg-white p-3 text-[var(--as-ink)]">
          <LobbyQr text={joinUrl} />
        </div>

        <p className="text-base font-semibold text-[var(--as-muted)]">
          {ready}
        </p>
      </div>

      {/* Floating player avatars */}
      {players.length > 0 ? (
        <ul className="pointer-events-none absolute inset-0 overflow-hidden">
          {players.map((player, index) => (
            <li
              key={player.userId}
              className={`aiyo-chip-pop absolute flex flex-col items-center gap-1 ${
                roamClasses[index % roamClasses.length]
              }`}
              style={{
                left: `${24 + ((index * 19) % 48)}%`,
                top: `${28 + ((index * 17) % 40)}%`,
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
