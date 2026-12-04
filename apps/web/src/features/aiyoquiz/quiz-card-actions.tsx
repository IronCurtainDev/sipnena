import { useState } from "react";
import type { AiyoLiveSummary, AiyoQuiz } from "@repo/contracts";
import {
  BarChart3,
  CheckCircle2,
  CopyPlus,
  Pencil,
  Play,
  Square,
  Trash2,
} from "lucide-react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";

type AiyoQuizCardActionsProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  quiz: AiyoQuiz;
  live: AiyoLiveSummary | null;
  busy: boolean;
  statusBusy: boolean;
  isReady: boolean;
  onStatusChange: (id: string, status: "draft" | "ready") => void;
  onEdit: (id: string) => void;
  onHost: (id: string) => void;
  onEndSession: (quizId: string, sessionId: string) => void;
  onReport: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => Promise<boolean>;
};

export function AiyoQuizCardActions({
  copy,
  studio,
  quiz,
  live,
  busy,
  statusBusy,
  isReady,
  onStatusChange,
  onEdit,
  onHost,
  onEndSession,
  onReport,
  onDuplicate,
  onDelete,
}: AiyoQuizCardActionsProps) {
  const [deleteError, setDeleteError] = useState("");

  return (
    <div className="mt-auto space-y-2 pt-1">
      {live ? (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            data-testid={`aiyoquiz-host-${quiz.id}`}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--as-pink)] px-4 text-sm font-bold text-white shadow-[0_12px_24px_-14px_rgba(255,45,120,0.9)] transition-transform hover:bg-[#e62068] active:scale-[0.98] disabled:opacity-50"
            onClick={() => onHost(quiz.id)}
          >
            <Play className="size-4" aria-hidden />
            {studio.resumePresenting}
          </button>
          <button
            type="button"
            disabled={busy}
            data-testid={`aiyoquiz-end-live-${quiz.id}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-white px-3.5 text-sm font-semibold text-red-700 transition-colors hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
            onClick={() => onEndSession(quiz.id, live.sessionId)}
          >
            <Square className="size-3.5" aria-hidden />
            {studio.endLive}
          </button>
        </div>
      ) : isReady ? (
        <button
          type="button"
          disabled={busy}
          data-testid={`aiyoquiz-host-${quiz.id}`}
          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--as-pink)] px-4 text-sm font-bold text-white shadow-[0_12px_24px_-14px_rgba(255,45,120,0.9)] transition-transform hover:bg-[#e62068] active:scale-[0.98] disabled:opacity-50"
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
          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--as-green)] px-4 text-sm font-bold whitespace-nowrap text-white transition-transform hover:brightness-105 active:scale-[0.98] disabled:opacity-50"
          onClick={() => onStatusChange(quiz.id, "ready")}
        >
          <CheckCircle2 className="size-4" aria-hidden />
          {studio.markReady}
        </button>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={busy}
          data-testid={`aiyoquiz-edit-${quiz.id}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-white px-3.5 text-sm font-semibold text-[var(--as-ink)] transition-colors hover:border-[var(--as-pink)]/25 hover:bg-[var(--as-pink-soft)]/20 disabled:opacity-50"
          onClick={() => onEdit(quiz.id)}
        >
          <Pencil className="size-4" aria-hidden />
          {copy.edit}
        </button>
        <button
          type="button"
          disabled={busy}
          aria-label={studio.report}
          title={studio.report}
          data-testid={`aiyoquiz-reports-${quiz.id}`}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--as-line)] bg-white text-[var(--as-ink)] transition-colors hover:border-[var(--as-pink)]/25 hover:bg-[var(--as-pink-soft)]/20 disabled:opacity-50"
          onClick={() => onReport(quiz.id)}
        >
          <BarChart3 className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          disabled={busy}
          aria-label={studio.duplicate}
          title={studio.duplicate}
          data-testid={`aiyoquiz-duplicate-${quiz.id}`}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--as-line)] bg-white text-[var(--as-ink)] transition-colors hover:border-[var(--as-pink)]/25 hover:bg-[var(--as-pink-soft)]/20 disabled:opacity-50"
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
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--as-line)] bg-white text-red-700 transition-colors hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          }
        />
      </div>
    </div>
  );
}
