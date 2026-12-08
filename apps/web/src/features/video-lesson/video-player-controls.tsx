import { useRef } from "react";
import {
  Captions,
  Headphones,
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
import type { VideoLessonStrings } from "./strings";

export type QualityId = "240p" | "360p" | "720p";

export const MOCK_TOTAL_SECONDS = 1110;

export const QUALITY_META: Record<QualityId, { label: string; mb: number }> = {
  "240p": { label: "240p Saver (~14 MB)", mb: 14 },
  "360p": { label: "360p Standard (~28 MB)", mb: 28 },
  "720p": { label: "720p HD (~58 MB)", mb: 58 },
};

export function getInitialVideoQuality(): QualityId {
  if (typeof navigator !== "undefined") {
    const conn = (navigator as { connection?: { saveData?: boolean } })
      .connection;
    if (conn?.saveData) return "240p";
  }
  if (typeof window !== "undefined" && window.innerWidth < 768) return "360p";
  return "720p";
}

export function formatVideoTime(sec: number): string {
  const mins = Math.floor(sec / 60);
  const remainder = sec % 60;
  return `${String(mins).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export function VideoHeaderBar({
  t,
  compact,
  quality,
  audioOnly,
  subtitles,
  onToggleAudio,
  onCycleSubtitles,
}: {
  t: VideoLessonStrings;
  compact: boolean;
  quality: QualityId;
  audioOnly: boolean;
  subtitles: "en" | "si" | "ta" | "off";
  onToggleAudio: () => void;
  onCycleSubtitles: () => void;
}) {
  return (
    <div className="z-10 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-b from-slate-950/90 to-transparent px-4 py-2.5 text-xs font-semibold text-white/95 sm:text-sm">
      <div className="flex items-center gap-2">
        <span>{t.termBadge}</span>
        {!compact ? (
          <>
            <span className="text-slate-400">·</span>
            <span className="font-normal text-slate-200">
              {t.videoAudioMeta} (~{QUALITY_META[quality].mb} MB)
            </span>
          </>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleAudio}
          aria-pressed={audioOnly}
          className={`flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold ${
            audioOnly
              ? "border-emerald-300 bg-emerald-800 text-white"
              : "border-white/15 bg-black/60 text-slate-200"
          }`}
        >
          <Headphones className="h-4 w-4" />
          <span>{audioOnly ? "Audio + Slides" : "Slides"}</span>
        </button>
        <button
          type="button"
          onClick={onCycleSubtitles}
          className={`flex min-h-11 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold ${
            subtitles !== "off"
              ? "border-[var(--nl-border-selected)]/60 bg-[var(--nl-primary)]/70 text-white"
              : "border-white/15 bg-black/60 text-slate-300"
          }`}
        >
          <Captions className="h-4 w-4" />
          <span>{subtitles.toUpperCase()}</span>
        </button>
      </div>
    </div>
  );
}

export function VideoScrubberBar({
  progressPercent,
  onSkip,
  onSeekToClientX,
}: {
  progressPercent: number;
  onSkip: (delta: number) => void;
  onSeekToClientX: (clientX: number, target: HTMLElement) => void;
}) {
  const draggingRef = useRef(false);
  return (
    <div className="relative z-10 w-full px-4 pt-2">
      <div
        role="slider"
        aria-label="Lesson progress scrubber"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") onSkip(-10);
          if (e.key === "ArrowRight") onSkip(10);
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          onSeekToClientX(e.clientX, e.currentTarget);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          onSeekToClientX(e.clientX, e.currentTarget);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="flex h-6 w-full cursor-pointer touch-none items-center"
      >
        <progress
          value={progressPercent}
          max={100}
          className="pointer-events-none h-2 w-full overflow-hidden rounded-full accent-[var(--nl-primary)]"
        />
      </div>
    </div>
  );
}

export function VideoControlsBar({
  isPlaying,
  isMuted,
  isFullscreen,
  seconds,
  totalSeconds,
  watchedPercent = 0,
  isDone = false,
  playbackSpeed,
  quality,
  onTogglePlay,
  onSkip,
  onToggleMute,
  onSpeedToggle,
  onQualityToggle,
  onToggleFullscreen,
}: {
  isPlaying: boolean;
  isMuted: boolean;
  isFullscreen: boolean;
  seconds: number;
  totalSeconds: number;
  watchedPercent?: number;
  isDone?: boolean;
  playbackSpeed: number;
  quality: QualityId;
  onTogglePlay: () => void;
  onSkip: (delta: number) => void;
  onToggleMute: () => void;
  onSpeedToggle: () => void;
  onQualityToggle: () => void;
  onToggleFullscreen: () => void;
}) {
  return (
    <div className="z-10 flex flex-wrap items-center justify-between gap-2 px-4 pb-3 pt-1 text-xs text-white">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-white hover:bg-white/10"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onSkip(-10)}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-200 hover:bg-white/10 hover:text-white"
          aria-label="Skip back 10 seconds"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onSkip(10)}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-200 hover:bg-white/10 hover:text-white"
          aria-label="Skip forward 10 seconds"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-200 hover:bg-white/10 hover:text-white"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4 text-rose-400" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <span className="font-mono text-xs text-slate-200">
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
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSpeedToggle}
          aria-label={`Playback speed ${playbackSpeed}x`}
          className="min-h-11 rounded-xl bg-slate-800/90 px-3 text-xs font-bold text-slate-100 hover:bg-slate-700"
        >
          {playbackSpeed}x
        </button>

        <button
          type="button"
          onClick={onQualityToggle}
          aria-label={`Video quality ${quality}`}
          className="min-h-11 rounded-xl bg-slate-800/90 px-3 text-xs font-bold text-slate-100 hover:bg-slate-700"
        >
          {quality}
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-200 hover:bg-white/10 hover:text-white"
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
