import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Play } from "lucide-react";
import type { WatchRange } from "@repo/contracts";
import { parseYoutubeVideoId, youtubePosterUrl } from "@/lib/youtube";
import {
  useFullscreenShell,
  usePlayerShortcuts,
  useWatchTracker,
  type WatchCoverageSnapshot,
  type WatchProgressPayload,
} from "./use-watch-tracker";
import { useYoutubePlayer } from "./use-youtube-player";
import {
  VideoIncompleteOverlay,
  YOUTUBE_SPEEDS,
  YoutubeControlsOverlay,
  YoutubeResumeChip,
} from "./youtube-controls-overlay";

interface YoutubeLessonEmbedProps {
  src: string;
  isPlaying: boolean;
  isDone?: boolean;
  initialPositionSec?: number;
  initialWatchedRanges?: WatchRange[];
  initialDurationSec?: number;
  onTogglePlay: () => void;
  onLessonFinished?: (payload?: WatchProgressPayload) => void;
  onIncompleteEnd?: (watchedPercent: number) => void;
  onProgressReport?: (payload: WatchProgressPayload) => void;
  onCoverageChange?: (snapshot: WatchCoverageSnapshot) => void;
}

export function YoutubeLessonEmbed({
  src,
  isPlaying,
  isDone = false,
  initialPositionSec = 0,
  initialWatchedRanges,
  initialDurationSec = 0,
  onTogglePlay,
  onLessonFinished,
  onIncompleteEnd,
  onProgressReport,
  onCoverageChange,
}: YoutubeLessonEmbedProps) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreenShell(shellRef);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [resumedAtSec] = useState(initialPositionSec);
  const [incompleteEndPct, setIncompleteEndPct] = useState<number | null>(null);
  const trackerRef = useRef<{
    notifyDuration: (d: number) => void;
    notifySeek: () => void;
    handleEnded: (d?: number) => void;
  }>({
    notifyDuration: () => undefined,
    notifySeek: () => undefined,
    handleEnded: () => undefined,
  });

  const videoId = parseYoutubeVideoId(src);
  const poster = youtubePosterUrl(src) ?? undefined;

  const yt = useYoutubePlayer({
    videoId,
    mountRef,
    isPlaying,
    initialPositionSec,
    initialDurationSec,
    onTogglePlay,
    onDuration: (dur) => trackerRef.current.notifyDuration(dur),
    onSeekReset: () => trackerRef.current.notifySeek(),
    onPlayingStarted: () => setIncompleteEndPct(null),
    onEnded: (dur) => trackerRef.current.handleEnded(dur),
  });

  const tracker = useWatchTracker({
    lessonKey: src,
    isPlaying: yt.ready && isPlaying && yt.ytPlaying,
    currentSec: yt.seconds,
    durationSec: yt.totalSeconds,
    playbackRate: speed,
    getExactPosition: () => yt.playerRef.current?.getCurrentTime() ?? null,
    initialWatchedRanges,
    initialDurationSec,
    initiallyCompleted: isDone,
    onProgressReport,
    onThresholdReached: onLessonFinished,
    onIncompleteEnd: (pct) => {
      setIncompleteEndPct(pct);
      onIncompleteEnd?.(pct);
    },
    onCoverageChange,
  });

  useEffect(() => {
    trackerRef.current = {
      notifyDuration: tracker.notifyDuration,
      notifySeek: tracker.notifySeek,
      handleEnded: tracker.handleEnded,
    };
  }, [tracker.notifyDuration, tracker.notifySeek, tracker.handleEnded]);

  const seekBy = (delta: number) => {
    const player = yt.playerRef.current;
    if (!player) return;
    tracker.notifySeek();
    const next = Math.min(
      yt.totalSeconds || Number.MAX_SAFE_INTEGER,
      Math.max(0, yt.seconds + delta),
    );
    player.seekTo(next, true);
    yt.setSeconds(next);
  };

  const toggleMute = () => {
    const player = yt.playerRef.current;
    if (!player) return;
    if (isMuted) {
      player.unMute?.();
      setIsMuted(false);
    } else {
      player.mute?.();
      setIsMuted(true);
    }
  };

  const cycleSpeed = () => {
    const idx = YOUTUBE_SPEEDS.indexOf(
      speed as (typeof YOUTUBE_SPEEDS)[number],
    );
    const next = YOUTUBE_SPEEDS[(idx + 1) % YOUTUBE_SPEEDS.length] ?? 1;
    yt.playerRef.current?.setPlaybackRate?.(next);
    setSpeed(next);
  };

  usePlayerShortcuts({
    onTogglePlay,
    onSeekBy: seekBy,
    onToggleMute: toggleMute,
    onToggleFullscreen: toggleFullscreen,
  });

  if (!videoId) return null;

  const seekToRatio = (clientX: number, target: HTMLElement) => {
    const player = yt.playerRef.current;
    if (!player || yt.totalSeconds <= 0) return;
    tracker.notifySeek();
    const rect = target.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const next = Math.floor(ratio * yt.totalSeconds);
    player.seekTo(next, true);
    yt.setSeconds(next);
  };

  const restartVideo = () => {
    tracker.notifySeek();
    yt.playerRef.current?.seekTo(0, true);
    yt.setSeconds(0);
    yt.setResumedBanner(false);
    setIncompleteEndPct(null);
    if (!isPlaying) onTogglePlay();
  };

  const blockMenu = (e: MouseEvent) => e.preventDefault();

  return (
    <div
      ref={shellRef}
      onContextMenu={blockMenu}
      className={`relative w-full overflow-hidden bg-slate-950 ${
        isFullscreen ? "h-full" : "aspect-[16/9]"
      }`}
    >
      {!yt.ready && poster ? (
        <img
          src={poster}
          alt="Lesson video thumbnail"
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />
      ) : null}
      <div className="absolute inset-0 overflow-hidden">
        <div
          ref={mountRef}
          className="absolute inset-x-0 -top-[14%] h-[128%] w-full [&_iframe]:h-full [&_iframe]:w-full"
        />
      </div>
      <button
        type="button"
        aria-label={isPlaying ? "Pause lesson video" : "Play lesson video"}
        onClick={onTogglePlay}
        onContextMenu={blockMenu}
        className="absolute inset-0 z-[12] cursor-default bg-transparent"
      />
      {incompleteEndPct !== null && !isDone ? (
        <VideoIncompleteOverlay
          watchedPercent={incompleteEndPct}
          onRestart={restartVideo}
        />
      ) : yt.resumedBanner ? (
        <YoutubeResumeChip
          resumedAtSec={resumedAtSec}
          onRestart={() => {
            tracker.notifySeek();
            yt.playerRef.current?.seekTo(0, true);
            yt.setSeconds(0);
            yt.setResumedBanner(false);
          }}
        />
      ) : null}
      {!isPlaying ? (
        <span className="pointer-events-none absolute inset-0 z-[13] m-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--nl-primary)]/90 text-[var(--nl-cream)] shadow-2xl ring-4 ring-[var(--nl-primary)]/30">
          <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
        </span>
      ) : null}
      <YoutubeControlsOverlay
        isPlaying={isPlaying}
        isMuted={isMuted}
        isFullscreen={isFullscreen}
        seconds={yt.seconds}
        totalSeconds={yt.totalSeconds}
        watchedPercent={tracker.watchedPercent}
        isDone={isDone}
        speed={speed}
        qualityLevels={yt.qualityLevels}
        currentQuality={yt.currentQuality}
        onTogglePlay={onTogglePlay}
        onSeekBy={seekBy}
        onSeekToRatio={seekToRatio}
        onToggleMute={toggleMute}
        onCycleSpeed={cycleSpeed}
        onSelectQuality={(level) => {
          yt.playerRef.current?.setPlaybackQuality?.(level);
          yt.setCurrentQuality(level);
        }}
        onToggleFullscreen={toggleFullscreen}
      />
    </div>
  );
}
