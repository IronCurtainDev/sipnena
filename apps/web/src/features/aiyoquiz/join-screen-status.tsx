import { AlertCircle, RefreshCw, Users } from "lucide-react";

export type JoinInfo = {
  joinCode: string;
  quizTitle: string;
  status: "lobby" | "live";
  phase: "lobby" | "question" | "results" | "leaderboard";
  playerCount: number;
};

export type JoinError = {
  title: string;
  detail: string;
  codeIssue?: boolean;
} | null;

export function formatStudentCount(count: number) {
  return count === 1 ? "1 student joined" : `${count} students joined`;
}

export function friendlyJoinInfoError(raw: string) {
  const lower = raw.toLowerCase();
  if (lower.includes("not found")) {
    return "Waiting for host — this quiz hasn't started live yet.";
  }
  if (lower.includes("ended")) {
    return "This live quiz has ended. Ask your teacher to start it again.";
  }
  return raw;
}

export function friendlyJoinSubmitError(raw: string, code: string): JoinError {
  const lower = raw.toLowerCase();
  if (lower.includes("not found")) {
    return {
      title: "Quiz not found",
      detail: `No live quiz matches code ${code}. Double-check the code or ask your teacher to click Host live.`,
      codeIssue: true,
    };
  }
  if (lower.includes("ended")) {
    return {
      title: "Live quiz has ended",
      detail:
        "This session already ended. Ask your teacher to start a new round.",
      codeIssue: true,
    };
  }
  if (lower.includes("full")) {
    return {
      title: "Quiz room is full",
      detail: "This live quiz has reached the maximum number of players.",
    };
  }
  if (lower.includes("too many") || lower.includes("rate")) {
    return {
      title: "Too many attempts",
      detail: "Please wait a few seconds before trying again.",
    };
  }
  return {
    title: "Couldn't join the game",
    detail: raw || "Check your connection and try again.",
  };
}

export function AiyoJoinStatusBanner({
  info,
  infoError,
  loading,
  onRefresh,
}: {
  info: JoinInfo | null;
  infoError: string;
  loading: boolean;
  onRefresh: () => void;
}) {
  if (info) {
    return (
      <div
        data-testid="aiyoquiz-join-info"
        className="flex items-start justify-between gap-2 rounded-2xl border border-[var(--as-pink)]/30 bg-[var(--as-pink-soft)]/25 p-4"
      >
        <div className="min-w-0">
          <p className="truncate text-base font-extrabold text-[var(--as-ink)]">
            {info.quizTitle}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--as-pink)] px-2.5 py-0.5 text-xs font-bold text-white">
              <span className="size-1.5 animate-pulse rounded-full bg-white" />
              {info.status === "live" ? "Live now" : "Lobby open"}
            </span>
            <span
              data-testid="aiyoquiz-join-student-count"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--as-ink)]"
            >
              <Users className="size-3.5 text-[var(--as-pink)]" aria-hidden />
              {formatStudentCount(info.playerCount)}
            </span>
          </div>
        </div>
        <button
          type="button"
          disabled={loading}
          aria-label="Refresh student count"
          onClick={onRefresh}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--as-muted)] ring-1 ring-[var(--as-line)] hover:text-[var(--as-ink)] disabled:opacity-50"
        >
          <RefreshCw
            className={`size-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden
          />
        </button>
      </div>
    );
  }
  if (!infoError) return null;
  return (
    <div
      data-testid="aiyoquiz-join-info-error"
      className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs font-semibold text-amber-900"
    >
      <span>{friendlyJoinInfoError(infoError)}</span>
      <button
        type="button"
        disabled={loading}
        aria-label="Refresh quiz status"
        onClick={onRefresh}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-amber-900 ring-1 ring-amber-200"
      >
        <RefreshCw
          className={`size-3.5 ${loading ? "animate-spin" : ""}`}
          aria-hidden
        />
      </button>
    </div>
  );
}

export function AiyoJoinErrorAlert({ error }: { error: JoinError }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      data-testid="aiyoquiz-join-error"
      className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-900"
    >
      <AlertCircle
        className="mt-0.5 size-5 shrink-0 text-red-600"
        aria-hidden
      />
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-bold">{error.title}</p>
        <p className="text-xs leading-relaxed text-red-800">{error.detail}</p>
      </div>
    </div>
  );
}
