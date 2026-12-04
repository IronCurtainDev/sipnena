import { useMemo, useState } from "react";
import { Search, Users, X } from "lucide-react";

export type LobbyPlayer = {
  userId: string;
  displayName: string;
  avatar?: string;
};

export function LobbyRoster({ players }: { players: LobbyPlayer[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return players;
    return players.filter((player) =>
      player.displayName.toLowerCase().includes(term),
    );
  }, [players, query]);

  return (
    <section
      data-testid="aiyoquiz-lobby-roster"
      className="flex h-full min-h-0 flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.045] backdrop-blur-md"
    >
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[var(--as-pink-soft)]">
            <Users className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-black text-white">
              Joined students
            </h2>
            <p className="text-xs font-semibold text-white/45">
              {players.length === 1
                ? "1 student is ready"
                : `${players.length} students are ready`}
            </p>
          </div>
        </div>
        <span
          data-testid="aiyoquiz-lobby-roster-count"
          className="inline-flex min-w-9 shrink-0 items-center justify-center rounded-full bg-[var(--as-pink)] px-2.5 py-1 text-sm font-black text-white"
        >
          {players.length}
        </span>
      </header>

      {players.length > 0 ? (
        <div className="shrink-0 border-b border-white/10 p-2.5">
          <label className="relative block">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/35"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a student"
              aria-label="Find a joined student"
              className="min-h-10 w-full rounded-xl border border-white/10 bg-white/[0.06] pr-9 pl-9 text-sm font-semibold text-white placeholder:text-white/35 focus:border-[var(--as-pink)]/60 focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear student search"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1.5 text-white/45 hover:bg-white/10 hover:text-white"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            ) : null}
          </label>
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5">
        {players.length === 0 ? (
          <div className="flex h-full min-h-48 flex-col items-center justify-center gap-3 px-5 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white/[0.06] text-white/35">
              <Users className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-bold text-white/70">
                Waiting for students
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/40">
                Names appear here as soon as students join the lobby.
              </p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-full min-h-32 flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm font-semibold text-white/60">
              No student matches “{query}”
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="min-h-9 rounded-lg border border-white/10 px-3 text-xs font-bold text-white/70 hover:bg-white/10"
            >
              Clear search
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((player) => (
              <li
                key={player.userId}
                data-testid={`aiyoquiz-lobby-player-${player.userId}`}
                className="aiyo-chip-pop flex min-w-0 items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.05] px-2.5 py-2"
              >
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl"
                  aria-hidden
                >
                  {player.avatar ?? "🙂"}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white/85">
                  {player.displayName}
                </span>
                <span
                  className="size-1.5 shrink-0 rounded-full bg-emerald-400"
                  aria-label="Ready"
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {filtered.length > 0 ? (
        <footer className="shrink-0 border-t border-white/10 px-4 py-2 text-xs font-semibold text-white/35">
          {query
            ? `${filtered.length} of ${players.length} shown`
            : "Scroll the list to see everyone"}
        </footer>
      ) : null}
    </section>
  );
}
