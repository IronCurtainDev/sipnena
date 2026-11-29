import { useState } from "react";
import type { AiyoLiveSummary, AiyoQuiz } from "@repo/contracts";
import {
  Check,
  CheckCircle2,
  Copy,
  CopyPlus,
  Pencil,
  Play,
  Square,
  Trash2,
  Users,
} from "lucide-react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { learnerLabel } from "./catalogue";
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
  onDuplicate,
  onDelete,
}: QuizLibraryCardProps) {
  const [copied, setCopied] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const isReady = quiz.status === "ready";
  const live = quiz.liveSession ?? null;
  const joinPath = `/aiyoquiz/join?code=${quiz.joinCode}`;

  const copyJoinLink = () => {
    void navigator.clipboard
      ?.writeText(`${window.location.origin}${joinPath}`)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      });
  };

  return (
    <li
      className={`flex min-h-[16rem] flex-col gap-4 rounded-2xl border bg-white p-5 transition-shadow hover:shadow-sm ${
        live
          ? "border-[var(--as-pink)] ring-1 ring-[var(--as-pink)]/30"
          : "border-[var(--as-line)]"
      }`}
      data-testid={`aiyoquiz-card-${quiz.id}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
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
        <span className="text-xs font-semibold text-[var(--as-muted)]">
          {quiz.questionCount} {studio.slidesUnit}
        </span>
      </div>

      {live ? (
        <div
          data-testid={`aiyoquiz-live-banner-${quiz.id}`}
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--as-pink)]/30 bg-[var(--as-pink-soft)]/35 px-3 py-2"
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

      <div className="flex-1 space-y-2">
        <h2 className="text-xl font-extrabold leading-snug text-[var(--as-ink)]">
          {quiz.title}
        </h2>
        <p className="text-sm font-medium text-[var(--as-muted)]">
          {learnerLabel(quiz.learnerGroup, quiz.grade)} · {quiz.subject}
        </p>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--as-line)] bg-[var(--as-stage)] px-3 py-2">
          <div className="min-w-0">
            <span className="text-xs font-medium text-[var(--as-muted)]">
              {studio.codeLabel}:{" "}
            </span>
            <span className="font-mono text-sm font-bold tracking-wider text-[var(--as-ink)]">
              {quiz.joinCode}
            </span>
          </div>
          <button
            type="button"
            onClick={copyJoinLink}
            className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 text-xs font-bold text-[var(--as-pink)] ring-1 ring-[var(--as-line)] transition-colors hover:bg-[var(--as-pink-soft)]/40"
          >
            {copied ? (
              <Check className="size-3.5" aria-hidden />
            ) : (
              <Copy className="size-3.5" aria-hidden />
            )}
            {copied ? copy.linkCopied : copy.copyLink}
          </button>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        {live ? (
          <>
            <button
              type="button"
              disabled={busy}
              data-testid={`aiyoquiz-host-${quiz.id}`}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--as-pink)] px-4 text-sm font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
              onClick={() => onHost(quiz.id)}
            >
              <Play className="size-4" aria-hidden />
              {studio.resumePresenting}
            </button>
            <button
              type="button"
              disabled={busy}
              data-testid={`aiyoquiz-end-live-${quiz.id}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-white px-3.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
              onClick={() => onEndSession(quiz.id, live.sessionId)}
            >
              <Square className="size-3.5" aria-hidden />
              {studio.endLive}
            </button>
          </>
        ) : isReady ? (
          <button
            type="button"
            disabled={busy}
            data-testid={`aiyoquiz-host-${quiz.id}`}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--as-pink)] px-4 text-sm font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
            onClick={() => onHost(quiz.id)}
          >
            <Play className="size-4" aria-hidden />
            {copy.host}
          </button>
        ) : (
          <button
            type="button"
            disabled={statusBusy || busy || quiz.questionCount === 0}
            data-testid={`aiyoquiz-mark-ready-${quiz.id}`}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--as-green)] px-4 text-sm font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
            onClick={() => onStatusChange(quiz.id, "ready")}
          >
            <CheckCircle2 className="size-4" aria-hidden />
            {studio.markReady}
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          data-testid={`aiyoquiz-edit-${quiz.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-white px-3.5 text-sm font-semibold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)] disabled:opacity-50"
          onClick={() => onEdit(quiz.id)}
        >
          <Pencil className="size-4" aria-hidden />
          {copy.edit}
        </button>
        <button
          type="button"
          disabled={busy}
          aria-label={studio.duplicate}
          title={studio.duplicate}
          data-testid={`aiyoquiz-duplicate-${quiz.id}`}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--as-line)] bg-white text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)] disabled:opacity-50"
          onClick={() => onDuplicate(quiz.id)}
        >
          <CopyPlus className="size-4" aria-hidden />
        </button>
        <ConfirmDialog
          title={studio.deleteTitle}
          description={
            <span>
              <strong className="font-semibold text-[var(--as-ink)]">
                {quiz.title}
              </strong>{" "}
              — {studio.deleteDescription}
            </span>
          }
          confirmLabel={copy.delete}
          destructive
          pending={busy}
          error={deleteError}
          onConfirm={async () => {
            setDeleteError("");
            const ok = await onDelete(quiz.id);
            if (!ok) setDeleteError(copy.error);
            return ok;
          }}
          trigger={
            <button
              type="button"
              disabled={busy}
              aria-label={copy.delete}
              title={copy.delete}
              data-testid={`aiyoquiz-delete-${quiz.id}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--as-line)] bg-white text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          }
        />
      </div>
    </li>
  );
}
