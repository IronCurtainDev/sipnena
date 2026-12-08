import { useRef } from "react";
import {
  AlertCircle,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { VIDEO_COMPLETION_THRESHOLD_PERCENT } from "@repo/contracts";
import { formatVideoTime } from "./video-player-controls";
import { YoutubeQualityMenu } from "./youtube-quality-menu";

export const YOUTUBE_SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;

interface YoutubeControlsOverlayProps {
  isPlaying: boolean;
  isMuted: boolean;
  isFullscreen: boolean;
  seconds: number;
  totalSeconds: number;
  watchedPercent: number;
  isDone?: boolean;
  speed: number;
  qualityLevels: string[];
  currentQuality: string;
  onTogglePlay: () => void;
  onSeekBy: (delta: number) => void;
  onSeekToRatio: (clientX: number, target: HTMLElement) => void;
  onToggleMute: () => void;
  onCycleSpeed: () => void;
  onSelectQuality: (level: string) => void;
  onToggleFullscreen: () => void;
}

export function YoutubeResumeChip({
  resumedAtSec,
  onRestart,
}: {
  resumedAtSec: number;
  onRestart: () => void;
}) {
  return (
    <div className="absolute left-3 top-3 z-20 flex items-center gap-2 rounded-full bg-slate-950/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
      <span>Resumed at {formatVideoTime(resumedAtSec)}</span>
      <button
        type="button"
        onClick={onRestart}
        className="underline hover:text-emerald-300"
      >
        Start over
      </button>
    </div>
  );
}

export function VideoIncompleteOverlay({
  watchedPercent,
  onRestart,
}: {
  watchedPercent: number;
  onRestart: () => void;
}) {
  return (
    <div
      role="status"
      data-testid="video-incomplete-notice"
      className="absolute inset-x-3 top-3 z-30 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-slate-950/92 px-3.5 py-2.5 text-xs text-amber-100 shadow-lg backdrop-blur-xs"
    >
      <span className="flex items-center gap-2 font-semibold">
        <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" />
        <span>
          Watch at least {VIDEO_COMPLETION_THRESHOLD_PERCENT}% of the video to
          complete this lesson ({watchedPercent}% watched so far).
        </span>
      </span>
      <button
        type="button"
        onClick={onRestart}
        className="rounded-lg bg-amber-300 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-amber-200"
      >
        Watch from start
      </button>
    </div>
  );
}

export function YoutubeControlsOverlay({
  isPlaying,
  isMuted,
  isFullscreen,
  seconds,
  totalSeconds,
  watchedPercent,
  isDone = false,
  speed,
  qualityLevels,
  currentQuality,
  onTogglePlay,
  onSeekBy,
  onSeekToRatio,
  onToggleMute,
  onCycleSpeed,
  onSelectQuality,
  onToggleFullscreen,
}: YoutubeControlsOverlayProps) {
  const draggingRef = useRef(false);
  const progressPercent =
    totalSeconds > 0
      ? Math.min(100, Math.round((seconds / totalSeconds) * 100))
      : 0;

  return (
    <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-3 pt-8">
      <div
        role="slider"
        aria-label="Lesson progress"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") onSeekBy(-10);
          if (e.key === "ArrowRight") onSeekBy(10);
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          onSeekToRatio(e.clientX, e.currentTarget);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          onSeekToRatio(e.clientX, e.currentTarget);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="mb-1.5 flex h-6 w-full cursor-pointer touch-none items-center"
      >
        <progress
          value={progressPercent}
          max={100}
          className="pointer-events-none h-2 w-full overflow-hidden rounded-full accent-[var(--nl-primary)]"
        />
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-white sm:gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-white/10"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onSeekBy(-10)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-white/10"
          aria-label="Skip back 10 seconds"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onSeekBy(10)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-white/10"
          aria-label="Skip forward 10 seconds"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-white/10"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4 text-rose-400" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <span className="px-1 text-xs font-semibold tabular-nums sm:text-sm">
          {formatVideoTime(seconds)} / {formatVideoTime(totalSeconds)}
        </span>
        {totalSeconds > 0 ? (
          <span
            className={`hidden rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums sm:inline-flex ${
              isDone || watchedPercent >= VIDEO_COMPLETION_THRESHOLD_PERCENT
                ? "bg-emerald-500/25 text-emerald-200"
                : "bg-white/15 text-slate-200"
            }`}
          >
            {isDone ? "Completed" : `${watchedPercent}% watched`}
          </span>
        ) : null}
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={onCycleSpeed}
            aria-label={`Playback speed ${speed}x`}
            className="min-h-10 rounded-xl bg-white/10 px-2.5 text-xs font-bold hover:bg-white/20"
          >
            {speed}x
          </button>
          <YoutubeQualityMenu
            levels={qualityLevels}
            currentQuality={currentQuality}
            onSelectQuality={onSelectQuality}
          />
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-white/10"
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <Minimize2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
