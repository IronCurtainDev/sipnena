import { useState } from "react";
import { Flag, RefreshCw, WifiOff } from "lucide-react";
import { getAiyoJoinInfo } from "./api";
import { AiyoMark } from "./aiyo-mark";

type EndedCardProps = {
  joinCode: string;
  variant: "ended" | "rejoin" | "disconnected";
  onRejoin: () => void;
  onJoinOther: () => void;
  onRetrySocket: () => void;
};

export function StudentSessionStatusCard({
  joinCode,
  variant,
  onRejoin,
  onJoinOther,
  onRetrySocket,
}: EndedCardProps) {
  const [checking, setChecking] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  const checkAgain = async () => {
    setChecking(true);
    setStatusNote("");
    try {
      await getAiyoJoinInfo(joinCode);
      onRejoin();
    } catch {
      setStatusNote("No new session has started yet. Ask your host to start.");
    } finally {
      setChecking(false);
    }
  };

  if (variant === "disconnected") {
    return (
      <div
        data-testid="aiyoquiz-session-disconnected"
        className="aiyo-phase-in flex flex-1 flex-col items-center justify-center gap-4 text-center"
      >
        <div className="flex size-16 items-center justify-center rounded-2xl bg-[var(--as-track)] text-[var(--as-ink)]">
          <WifiOff className="size-8" aria-hidden />
        </div>
        <h1 className="text-2xl font-extrabold text-[var(--as-ink)]">
          Connection paused
        </h1>
        <p className="max-w-xs text-sm text-[var(--as-muted)]">
          Could not reach the live quiz room right now. Check your connection
          and try again.
        </p>
        <div className="mt-2 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={onRetrySocket}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--as-pink)] px-5 text-base font-bold text-white transition-transform active:scale-[0.98]"
          >
            <RefreshCw className="size-4" aria-hidden />
            Reconnect
          </button>
          <button
            type="button"
            onClick={onJoinOther}
            className="min-h-11 w-full rounded-xl border border-[var(--as-line)] bg-white px-5 text-sm font-semibold text-[var(--as-ink)] hover:bg-[var(--as-track)]"
          >
            Join another quiz
          </button>
        </div>
      </div>
    );
  }

  if (variant === "rejoin") {
    return (
      <div
        data-testid="aiyoquiz-session-rejoin"
        className="aiyo-phase-in flex flex-1 flex-col items-center justify-center gap-4 text-center"
      >
        <AiyoMark />
        <h1 className="mt-2 text-2xl font-extrabold text-[var(--as-ink)]">
          New live round started
        </h1>
        <p className="max-w-xs text-sm text-[var(--as-muted)]">
          The host restarted this quiz. Tap below to join the fresh session.
        </p>
        <button
          type="button"
          onClick={onRejoin}
          className="mt-2 min-h-12 w-full rounded-xl bg-[var(--as-pink)] px-5 text-base font-bold text-white transition-transform active:scale-[0.98]"
        >
          Join new session
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="aiyoquiz-session-ended"
      className="aiyo-phase-in flex flex-1 flex-col items-center justify-center gap-4 text-center"
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-[var(--as-pink-soft)] text-[var(--as-pink)]">
        <Flag className="size-8" aria-hidden />
      </div>
      <h1 className="text-2xl font-extrabold text-[var(--as-ink)]">
        This live quiz has ended
      </h1>
      <p className="max-w-xs text-sm text-[var(--as-muted)]">
        The teacher stopped presenting this session. Wait for a new session or
        enter another join code.
      </p>
      {statusNote ? (
        <p className="rounded-xl bg-[var(--as-track)] px-3.5 py-2 text-xs font-semibold text-[var(--as-muted)]">
          {statusNote}
        </p>
      ) : null}
      <div className="mt-2 flex w-full flex-col gap-2.5">
        <button
          type="button"
          disabled={checking}
          onClick={() => void checkAgain()}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--as-pink)] px-5 text-base font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          <RefreshCw
            className={`size-4 ${checking ? "animate-spin" : ""}`}
            aria-hidden
          />
          Check if quiz restarted
        </button>
        <button
          type="button"
          onClick={onJoinOther}
          className="min-h-11 w-full rounded-xl border border-[var(--as-line)] bg-white px-5 text-sm font-semibold text-[var(--as-ink)] hover:bg-[var(--as-track)]"
        >
          Join another quiz
        </button>
      </div>
    </div>
  );
}
