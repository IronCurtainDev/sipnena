import { useEffect, useRef, useState } from "react";
import { Headphones, Pause, Play } from "lucide-react";
import {
  VIDEO_COMPLETION_THRESHOLD_PERCENT,
  type WatchRange,
} from "@repo/contracts";
import { isYoutubeUrl } from "@/lib/youtube";
import type { VideoLessonStrings } from "./strings";
import {
  getInitialVideoQuality,
  MOCK_TOTAL_SECONDS,
  QUALITY_META,
  VideoControlsBar,
  VideoHeaderBar,
  VideoScrubberBar,
  type QualityId,
} from "./video-player-controls";
import { useHtmlVideoPlayer } from "./use-html-video-player";
import { useLessonFinishedGuard } from "./use-lesson-finished";
import {
  useWatchTracker,
  type WatchCoverageSnapshot,
  type WatchProgressPayload,
} from "./use-watch-tracker";
import { VideoIncompleteOverlay } from "./youtube-controls-overlay";
import { YoutubeLessonEmbed } from "./youtube-lesson-embed";

interface VideoPlayerProps {
  t: VideoLessonStrings;
  isPlaying: boolean;
  isDone?: boolean;
  initialPositionSec?: number;
  initialWatchedRanges?: WatchRange[];
  initialDurationSec?: number;
  onTogglePlay: () => void;
  onToast: (msg: string) => void;
  onLessonFinished?: (payload?: WatchProgressPayload) => void;
  onProgressReport?: (payload: WatchProgressPayload) => void;
  onCoverageChange?: (snapshot: WatchCoverageSnapshot) => void;
  compact?: boolean;
  src?: string;
  poster?: string;
}

export function VideoPlayer({
  t,
  isPlaying,
  isDone = false,
  initialPositionSec = 0,
  initialWatchedRanges,
  initialDurationSec = 0,
  onTogglePlay,
  onToast,
  onLessonFinished,
  onProgressReport,
  onCoverageChange,
  compact = false,
  src,
  poster,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const youtube = isYoutubeUrl(src);
  const hasHtmlVideo = Boolean(src?.trim()) && !youtube;
  const notifyFinished = useLessonFinishedGuard(src, onLessonFinished);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [subtitles, setSubtitles] = useState<"en" | "si" | "ta" | "off">("si");
  const [quality, setQuality] = useState<QualityId>(getInitialVideoQuality);
  const [audioOnly, setAudioOnly] = useState(false);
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

  const media = useHtmlVideoPlayer({
    videoRef,
    src,
    youtube,
    hasHtmlVideo,
    isPlaying,
    isMuted,
    playbackSpeed,
    initialPositionSec,
    initialDurationSec,
    onTogglePlay,
    onDuration: (dur) => trackerRef.current.notifyDuration(dur),
    onSeekReset: () => trackerRef.current.notifySeek(),
    onPlayingStarted: () => setIncompleteEndPct(null),
    onEnded: (dur) => trackerRef.current.handleEnded(dur),
  });

  const tracker = useWatchTracker({
    lessonKey: src ?? "mock",
    isPlaying: !youtube && isPlaying,
    currentSec: media.seconds,
    durationSec: media.totalSeconds,
    playbackRate: playbackSpeed,
    getExactPosition: () =>
      hasHtmlVideo ? (videoRef.current?.currentTime ?? null) : null,
    initialWatchedRanges,
    initialDurationSec: hasHtmlVideo ? initialDurationSec : MOCK_TOTAL_SECONDS,
    initiallyCompleted: isDone,
    onProgressReport,
    onThresholdReached: notifyFinished,
    onIncompleteEnd: (pct) => {
      setIncompleteEndPct(pct);
      onToast(
        `Watch at least ${VIDEO_COMPLETION_THRESHOLD_PERCENT}% of the video to complete this lesson (${pct}% watched so far).`,
      );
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

  if (youtube && src) {
    return (
      <div
        className={`overflow-hidden border border-slate-800 bg-slate-950 shadow-xl ${
          compact ? "rounded-none" : "rounded-2xl"
        }`}
      >
        <YoutubeLessonEmbed
          src={src}
          isPlaying={isPlaying}
          isDone={isDone}
          initialPositionSec={initialPositionSec}
          initialWatchedRanges={initialWatchedRanges}
          initialDurationSec={initialDurationSec}
          onTogglePlay={onTogglePlay}
          onLessonFinished={notifyFinished}
          onIncompleteEnd={(pct) =>
            onToast(
              `Watch at least ${VIDEO_COMPLETION_THRESHOLD_PERCENT}% of the video to complete this lesson (${pct}% watched so far).`,
            )
          }
          onProgressReport={onProgressReport}
          onCoverageChange={onCoverageChange}
        />
      </div>
    );
  }

  const progressPercent =
    media.totalSeconds > 0
      ? Math.min(100, Math.round((media.seconds / media.totalSeconds) * 100))
      : 0;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`group relative flex flex-col overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl ${
        compact ? "rounded-none" : "rounded-2xl"
      } ${isFullscreen ? "fixed inset-0 z-50 rounded-none border-0" : ""}`}
    >
      <VideoHeaderBar
        t={t}
        compact={compact}
        quality={quality}
        audioOnly={audioOnly}
        subtitles={subtitles}
        onToggleAudio={() => {
          setAudioOnly((v) => !v);
          onToast(audioOnly ? "Video stream enabled" : "Audio + slides");
        }}
        onCycleSubtitles={() => {
          const modes: Array<"si" | "ta" | "en" | "off"> = [
            "si",
            "ta",
            "en",
            "off",
          ];
          const next =
            modes[(modes.indexOf(subtitles) + 1) % modes.length] ?? "si";
          setSubtitles(next);
          onToast(next === "off" ? "Subtitles Off" : `Captions: ${next}`);
        }}
      />

      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {incompleteEndPct !== null && !isDone ? (
          <VideoIncompleteOverlay
            watchedPercent={incompleteEndPct}
            onRestart={media.restart}
          />
        ) : null}
        {audioOnly ? (
          <div className="flex h-full items-center justify-center bg-slate-900 text-white">
            <Headphones className="h-10 w-10 text-emerald-300" />
          </div>
        ) : hasHtmlVideo ? (
          <video
            ref={videoRef}
            key={src}
            src={src}
            poster={poster}
            playsInline
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            className="h-full w-full bg-black object-contain"
            onClick={onTogglePlay}
            onContextMenu={(e) => e.preventDefault()}
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-slate-950">
            {poster ? (
              <img
                src={poster}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-70"
              />
            ) : null}
            <p className="relative z-10 rounded-lg bg-black/55 px-3 py-1.5 text-sm font-semibold text-white">
              Video unavailable
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onTogglePlay}
          className="absolute inset-0 z-20 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--nl-primary)]/90 text-[var(--nl-cream)] shadow-2xl ring-4 ring-[var(--nl-primary)]/30"
          aria-label={isPlaying ? "Pause lesson video" : "Play lesson video"}
        >
          {isPlaying ? (
            <Pause className="h-7 w-7 fill-current" />
          ) : (
            <Play className="ml-1 h-7 w-7 fill-current" />
          )}
        </button>
      </div>

      <VideoScrubberBar
        progressPercent={progressPercent}
        onSkip={media.skipBy}
        onSeekToClientX={media.seekToClientX}
      />

      <VideoControlsBar
        isPlaying={isPlaying}
        isMuted={isMuted}
        isFullscreen={isFullscreen}
        seconds={media.seconds}
        totalSeconds={media.totalSeconds || MOCK_TOTAL_SECONDS}
        watchedPercent={tracker.watchedPercent}
        isDone={isDone}
        playbackSpeed={playbackSpeed}
        quality={quality}
        onTogglePlay={onTogglePlay}
        onSkip={media.skipBy}
        onToggleMute={() => {
          setIsMuted(!isMuted);
          onToast(isMuted ? "Audio Unmuted" : "Audio Muted");
        }}
        onSpeedToggle={() => {
          const speeds = [1.0, 1.25, 1.5, 2.0];
          const next =
            speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length] ?? 1;
          setPlaybackSpeed(next);
          onToast(`Speed: ${next}x`);
        }}
        onQualityToggle={() => {
          const order: QualityId[] = ["240p", "360p", "720p"];
          const next =
            order[(order.indexOf(quality) + 1) % order.length] ?? "360p";
          setQuality(next);
          onToast(`Video quality: ${QUALITY_META[next].label}`);
        }}
        onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
      />
    </div>
  );
}
