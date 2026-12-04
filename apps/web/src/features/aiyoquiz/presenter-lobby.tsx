import { useEffect, useRef, useState } from "react";
import { Check, Copy, Play, Radio, Users } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { LobbyRoster, type LobbyPlayer } from "./lobby-roster";
import { playAiyoSfx } from "./live-sfx";
import { aiyoJoinUrl, LobbyQr } from "./present-join-bar";

export function AiyoPresenterLobby({
  joinCode,
  players,
  onStart,
  startLabel,
}: {
  joinCode: string;
  players: LobbyPlayer[];
  onStart: () => void;
  startLabel: string;
}) {
  const prevCount = useRef(players.length);
  const joinUrl = aiyoJoinUrl(joinCode);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  useEffect(() => {
    if (players.length > prevCount.current) playAiyoSfx("join");
    prevCount.current = players.length;
  }, [players.length]);

  const copyLink = () => {
    void copyText(joinUrl).then((ok) => {
      setCopyState(ok ? "copied" : "failed");
      window.setTimeout(() => setCopyState("idle"), 2400);
    });
  };

  const ready =
    players.length === 0
      ? "Waiting for players to join…"
      : players.length === 1
        ? "1 player ready"
        : `${players.length} players ready`;

  return (
    <div
      className="aiyo-phase-in relative flex flex-1 flex-col overflow-y-auto bg-[#0a0910] text-white md:overflow-hidden"
      data-testid="aiyoquiz-lobby"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(255,45,120,0.22),transparent_45%),radial-gradient(circle_at_90%_90%,rgba(76,201,240,0.14),transparent_42%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full border-[48px] border-white/[0.035]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 size-[22rem] rounded-full bg-[var(--as-pink)]/10 blur-3xl"
      />

      <div className="relative z-10 flex flex-1 flex-col px-4 py-4 sm:px-8 sm:py-6 lg:px-10">
        <div className="flex shrink-0 items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold tracking-[0.2em] uppercase backdrop-blur-sm">
            <Radio
              className="size-3.5 text-[var(--as-pink-soft)]"
              aria-hidden
            />
            AiyoSlide lobby
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-xs font-bold text-emerald-100">
            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
            Live
          </span>
        </div>

        <div className="mt-4 grid min-h-0 flex-1 items-stretch gap-5 md:mt-3 md:grid-cols-[minmax(0,1fr)_minmax(18rem,0.82fr)] md:gap-6 xl:gap-8">
          <div className="flex min-w-0 flex-col text-center md:text-left">
            <h1 className="text-3xl leading-[1.05] font-black tracking-tight sm:text-5xl xl:text-6xl">
              Join the quiz
            </h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-white/60 sm:mt-3 sm:text-base md:mx-0">
              Share the code or QR, then start when everyone is in.
            </p>

            <div className="relative mx-auto mt-4 w-full max-w-2xl sm:mt-5 md:mx-0">
              <div
                aria-hidden
                className="absolute -inset-3 rounded-[2rem] bg-[var(--as-pink)]/20 blur-2xl"
              />
              <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-3 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md sm:rounded-[1.75rem] sm:p-5">
                <span className="text-xs font-bold tracking-[0.3em] text-white/45 uppercase">
                  Join code
                </span>
                <span
                  className="mt-1 block font-mono text-4xl leading-none font-black tracking-[0.16em] text-white sm:text-6xl xl:text-7xl"
                  data-testid="aiyoquiz-join-code"
                >
                  {joinCode}
                </span>
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] p-1.5 pl-3">
                  <code className="min-w-0 flex-1 truncate text-xs font-semibold text-white/70 select-all sm:text-sm">
                    {joinUrl.replace(/^https?:\/\//, "")}
                  </code>
                  <button
                    type="button"
                    data-testid="aiyoquiz-copy-link"
                    onClick={copyLink}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
                  >
                    {copyState === "copied" ? (
                      <Check
                        className="size-3.5 text-emerald-300"
                        aria-hidden
                      />
                    ) : (
                      <Copy className="size-3.5" aria-hidden />
                    )}
                    {copyState === "copied" ? "Copied" : "Copy link"}
                  </button>
                </div>
                {copyState === "failed" ? (
                  <p className="mt-1.5 text-left text-xs font-semibold text-amber-200">
                    Copy was blocked. Select the link above and copy it.
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 sm:mt-4 md:justify-start">
              <span
                data-testid="aiyoquiz-host-joined-count"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-sm font-semibold text-white/85"
              >
                <Users
                  className="size-4 text-[var(--as-pink-soft)]"
                  aria-hidden
                />
                {players.length === 1
                  ? "1 student joined"
                  : `${players.length} students joined`}
              </span>
              <span className="text-xs font-semibold text-white/45">
                {ready}
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-stretch md:mt-auto md:pt-4">
              <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] p-2.5">
                <div className="rounded-xl bg-white p-2 text-[#0a0910]">
                  <LobbyQr text={joinUrl} />
                </div>
              </div>
              <div className="flex flex-col justify-center gap-2">
                <ol className="hidden grid-cols-3 gap-1.5 sm:grid">
                  {[
                    ["1", "Open"],
                    ["2", "Enter code"],
                    ["3", "Wait"],
                  ].map(([step, label]) => (
                    <li
                      key={step}
                      className="rounded-xl border border-white/10 bg-white/[0.05] px-2 py-1.5 text-center"
                    >
                      <span className="mx-auto flex size-6 items-center justify-center rounded-full bg-[var(--as-pink)]/20 text-[11px] font-black text-[var(--as-pink-soft)]">
                        {step}
                      </span>
                      <p className="mt-1 text-[11px] leading-tight font-semibold text-white/55">
                        {label}
                      </p>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  data-testid="aiyoquiz-start"
                  onClick={onStart}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--as-pink)] px-8 text-base font-black text-white shadow-[0_20px_40px_-18px_rgba(255,45,120,0.9)] transition-transform hover:bg-[#e62068] active:scale-[0.98] sm:min-h-14 sm:text-lg"
                >
                  <Play className="size-5 fill-current" aria-hidden />
                  {startLabel}
                </button>
              </div>
            </div>
          </div>

          <div className="h-[24rem] min-h-0 sm:h-[28rem] md:h-auto">
            <LobbyRoster players={players} />
          </div>
        </div>
      </div>
    </div>
  );
}
