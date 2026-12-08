import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Clock,
  Lock,
  Paperclip,
} from "lucide-react";
import { VIDEO_COMPLETION_THRESHOLD_PERCENT } from "@repo/contracts";
import type { VideoLessonStrings } from "./strings";

interface AdjacentLesson {
  id: string;
  title: string;
  isLocked?: boolean;
}

interface LessonActionBarProps {
  t: VideoLessonStrings;
  lessonTitle: string;
  lessonCounter: string;
  unitTitle?: string;
  watchedSec?: number;
  watchedPercent?: number;
  isVideoLesson?: boolean;
  viewCount?: number;
  isDone: boolean;
  canToggleComplete?: boolean;
  completing?: boolean;
  onToggleComplete?: () => void;
  filesCount?: number;
  onOpenFiles?: () => void;
  prevLesson?: AdjacentLesson | null;
  nextLesson?: AdjacentLesson | null;
  onSelectLesson?: (id: string, isLocked?: boolean) => void;
  courseMode?: boolean;
}

function formatWatchedLabel(sec: number): string {
  if (sec < 60) return `${sec}s watched`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem > 0 ? `${mins}m ${rem}s watched` : `${mins}m watched`;
}

export function LessonActionBar({
  t,
  lessonTitle,
  lessonCounter,
  unitTitle,
  watchedSec = 0,
  watchedPercent = 0,
  isVideoLesson = false,
  viewCount = 0,
  isDone,
  canToggleComplete = true,
  completing = false,
  onToggleComplete,
  filesCount = 0,
  onOpenFiles,
  prevLesson,
  nextLesson,
  onSelectLesson,
  courseMode = false,
}: LessonActionBarProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-[min(100%,18rem)] flex-1 space-y-1">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--nl-text-secondary)]">
            {unitTitle ? `${unitTitle} · ${lessonCounter}` : lessonCounter}
          </p>
          <h1 className="text-xl font-extrabold leading-snug text-[var(--nl-text-main)] sm:text-2xl">
            {lessonTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-semibold text-[var(--nl-text-muted)]">
            {watchedSec > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--nl-cream)] px-2.5 py-0.5 tabular-nums text-[var(--nl-primary)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatWatchedLabel(watchedSec)}
              </span>
            ) : null}
            {viewCount > 0 ? (
              <span className="tabular-nums">
                Opened {viewCount} time{viewCount === 1 ? "" : "s"}
              </span>
            ) : null}
            {!courseMode ? <span>{t.lessonSubtitle}</span> : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {canToggleComplete && onToggleComplete ? (
            <button
              type="button"
              disabled={completing}
              onClick={onToggleComplete}
              data-testid="lesson-complete-toggle"
              className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition active:scale-[0.99] disabled:opacity-60 ${
                isDone
                  ? "bg-emerald-700 text-white hover:bg-emerald-800"
                  : "bg-[var(--nl-primary)] text-[var(--nl-cream)] hover:bg-[var(--nl-primary-hover)]"
              }`}
            >
              {isDone ? (
                <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <CircleCheck className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {completing
                  ? "Saving…"
                  : isDone
                    ? t.markedDone
                    : "Mark complete"}
              </span>
            </button>
          ) : isDone ? (
            <span
              data-testid="lesson-completed-badge"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white"
            >
              <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              <span>{t.markedDone}</span>
            </span>
          ) : isVideoLesson ? (
            <div
              data-testid="video-watch-requirement"
              className="flex min-h-[46px] flex-col justify-center gap-1 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)]/80 px-3.5 py-1.5"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--nl-text-main)] tabular-nums">
                <Lock
                  className="h-3.5 w-3.5 shrink-0 text-[var(--nl-primary)]"
                  aria-hidden="true"
                />
                <span>
                  {watchedPercent}% / {VIDEO_COMPLETION_THRESHOLD_PERCENT}%
                  watched to complete
                </span>
              </span>
              <progress
                value={Math.min(
                  watchedPercent,
                  VIDEO_COMPLETION_THRESHOLD_PERCENT,
                )}
                max={VIDEO_COMPLETION_THRESHOLD_PERCENT}
                aria-label="Video completion progress"
                className="h-1.5 w-full overflow-hidden rounded-full accent-[var(--nl-primary)]"
              />
            </div>
          ) : null}

          {filesCount > 0 && onOpenFiles ? (
            <button
              type="button"
              onClick={onOpenFiles}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-text-main)] transition hover:bg-[var(--nl-olive)]"
            >
              <Paperclip className="h-4 w-4" aria-hidden="true" />
              <span>Files ({filesCount})</span>
            </button>
          ) : null}
        </div>
      </div>

      {onSelectLesson && (prevLesson || nextLesson) ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nl-border)] pt-3">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => onSelectLesson(prevLesson.id, prevLesson.isLocked)}
              className="inline-flex min-h-[42px] max-w-[48%] items-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)]/50 px-3 text-xs font-bold text-[var(--nl-text-main)] transition hover:bg-[var(--nl-olive)]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Prev: {prevLesson.title}</span>
            </button>
          ) : (
            <span />
          )}

          {nextLesson ? (
            <button
              type="button"
              onClick={() => onSelectLesson(nextLesson.id, nextLesson.isLocked)}
              className="inline-flex min-h-[42px] max-w-[48%] items-center gap-2 rounded-xl border border-[var(--nl-primary)]/25 bg-[var(--nl-olive)] px-3.5 text-xs font-bold text-[var(--nl-primary)] transition hover:bg-[var(--nl-sage)]"
            >
              <span className="truncate">Next: {nextLesson.title}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
