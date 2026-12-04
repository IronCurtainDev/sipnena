import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import type { AiyoLiveSummary, AiyoQuiz } from "@repo/contracts";
import { BookOpen, Check, Copy, Users } from "lucide-react";
import { learnerLabel } from "./catalogue";
import { AiyoQuizCardActions } from "./quiz-card-actions";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";

type QuizLibraryCardProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  quiz: AiyoQuiz;
  busy: boolean;
  statusBusy: boolean;
  onStatusChange: (id: string, status: "draft" | "ready") => void;
  onEdit: (id: string) => void;
  onHost: (id: string) => void;
  onEndSession: (quizId: string, sessionId: string) => void;
  onReport: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => Promise<boolean>;
};

function formatLivePhase(live: AiyoLiveSummary, studio: AiyoStudioCopy) {
  if (live.phase === "lobby") return studio.inLobby;
  if (live.phase === "results") return studio.liveResults;
  if (live.phase === "leaderboard") return studio.liveLeaderboard;
  if (live.questionIndex >= 0 && live.questionTotal > 0) {
    return `${studio.liveNow} · Q${live.questionIndex + 1}/${live.questionTotal}`;
  }
  return studio.liveNow;
}

function formatStudentCount(count: number) {
  return count === 1 ? "1 student joined" : `${count} students joined`;
}

function slideLabel(count: number, studio: AiyoStudioCopy) {
  return `${count} ${count === 1 ? "slide" : studio.slidesUnit}`;
}

export function AiyoQuizLibraryCard({
  copy,
  studio,
  quiz,
  busy,
  statusBusy,
  onStatusChange,
  onEdit,
  onHost,
  onEndSession,
  onReport,
  onDuplicate,
  onDelete,
}: QuizLibraryCardProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const isReady = quiz.status === "ready";
  const live = quiz.liveSession ?? null;
  const joinPath = `/aiyoquiz/join?code=${quiz.joinCode}`;
  const joinUrl = `${window.location.origin}${joinPath}`;

  const copyJoinLink = () => {
    void copyText(joinUrl).then((ok) => {
      setCopyState(ok ? "copied" : "failed");
      window.setTimeout(() => setCopyState("idle"), 2000);
    });
  };

  return (
    <li
      className={`group relative flex min-h-[18rem] flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_1px_2px_rgba(26,26,26,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-28px_rgba(26,26,26,0.4)] ${
        live
          ? "border-[var(--as-pink)]/60 ring-2 ring-[var(--as-pink)]/15"
          : "border-[var(--as-line)] hover:border-[var(--as-pink)]/30"
      }`}
      data-testid={`aiyoquiz-card-${quiz.id}`}
    >
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 h-1 ${
          live
            ? "bg-[var(--as-pink)]"
            : isReady
              ? "bg-[var(--as-green)]"
              : "bg-[var(--as-gold)]"
        }`}
      />

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ${
                live
                  ? "bg-[var(--as-pink-soft)]/60 text-[var(--as-pink)] ring-[var(--as-pink)]/15"
                  : isReady
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                    : "bg-amber-50 text-amber-700 ring-amber-100"
              }`}
            >
              <BookOpen className="size-4.5" aria-hidden />
            </span>
            <div
              role="group"
              aria-label={studio.quizStatus}
              data-testid={`aiyoquiz-status-toggle-${quiz.id}`}
              className="inline-flex rounded-xl border border-[var(--as-line)] bg-[var(--as-track)] p-0.5"
            >
              <button
                type="button"
                disabled={statusBusy || busy || Boolean(live)}
                aria-pressed={!isReady}
                title={live ? studio.endLive : undefined}
                className={`min-h-8 rounded-lg px-3 text-xs font-bold transition-colors ${
                  !isReady
                    ? "bg-amber-100 text-amber-950 shadow-xs"
                    : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
                } disabled:opacity-60`}
                onClick={() => {
                  if (isReady && !live) onStatusChange(quiz.id, "draft");
                }}
              >
                {studio.statusDraft}
              </button>
              <button
                type="button"
                disabled={statusBusy || busy || quiz.questionCount === 0}
                aria-pressed={isReady}
                className={`min-h-8 rounded-lg px-3 text-xs font-bold transition-colors ${
                  isReady
                    ? "bg-[var(--as-green)] text-white shadow-xs"
                    : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
                } disabled:opacity-60`}
                onClick={() => {
                  if (!isReady) onStatusChange(quiz.id, "ready");
                }}
              >
                {studio.statusReady}
              </button>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-[var(--as-line)] bg-[var(--as-stage)] px-2.5 py-1 text-xs font-bold text-[var(--as-muted)]">
            {slideLabel(quiz.questionCount, studio)}
          </span>
        </div>

        {live ? (
          <div
            data-testid={`aiyoquiz-live-banner-${quiz.id}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--as-pink)]/25 bg-[linear-gradient(120deg,rgba(255,45,120,0.1),rgba(255,183,3,0.08))] px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--as-pink)] px-2.5 py-0.5 text-xs font-bold text-white">
                <span className="size-2 animate-pulse rounded-full bg-white" />
                {studio.presenting}
              </span>
              <span className="text-xs font-bold text-[var(--as-ink)]">
                {formatLivePhase(live, studio)}
              </span>
            </div>
            <span
              data-testid={`aiyoquiz-live-count-${quiz.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--as-ink)]"
            >
              <Users className="size-3.5 text-[var(--as-pink)]" aria-hidden />
              {formatStudentCount(live.playerCount)}
            </span>
          </div>
        ) : null}

        <div className="flex-1 space-y-1.5">
          <h2 className="line-clamp-2 text-lg leading-snug font-extrabold text-[var(--as-ink)]">
            {quiz.title}
          </h2>
          <p className="text-sm font-medium text-[var(--as-muted)]">
            {learnerLabel(quiz.learnerGroup, quiz.grade)} · {quiz.subject}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--as-line)] bg-[var(--as-stage)]/70 px-3 py-2">
          <div className="min-w-0">
            <span className="block text-xs font-semibold tracking-wide text-[var(--as-muted)] uppercase">
              {studio.codeLabel}
            </span>
            <span className="font-mono text-base font-bold tracking-[0.2em] text-[var(--as-ink)]">
              {quiz.joinCode}
            </span>
          </div>
          <button
            type="button"
            onClick={copyJoinLink}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 text-xs font-bold text-[var(--as-pink)] ring-1 ring-[var(--as-line)] transition-colors hover:bg-[var(--as-pink-soft)]/40"
          >
            {copyState === "copied" ? (
              <Check className="size-3.5" aria-hidden />
            ) : (
              <Copy className="size-3.5" aria-hidden />
            )}
            {copyState === "copied"
              ? copy.linkCopied
              : copyState === "failed"
                ? "Copy failed"
                : copy.copyLink}
          </button>
        </div>
        <p
          className="truncate px-1 text-xs font-medium text-[var(--as-muted)] select-all"
          title={joinUrl}
          data-testid={`aiyoquiz-join-url-${quiz.id}`}
        >
          {joinUrl}
        </p>

        <AiyoQuizCardActions
          copy={copy}
          studio={studio}
          quiz={quiz}
          live={live}
          busy={busy}
          statusBusy={statusBusy}
          isReady={isReady}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onHost={onHost}
          onEndSession={onEndSession}
          onReport={onReport}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      </div>
    </li>
  );
}
