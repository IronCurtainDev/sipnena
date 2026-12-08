import { useEffect, useRef, useState, type RefObject } from "react";
import { MOCK_TOTAL_SECONDS } from "./video-player-controls";

/** Syncs an HTML5 <video> element or fallback timer with anti-skip callbacks. */
export function useHtmlVideoPlayer(options: {
  videoRef: RefObject<HTMLVideoElement | null>;
  src?: string;
  youtube: boolean;
  hasHtmlVideo: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  playbackSpeed: number;
  initialPositionSec: number;
  initialDurationSec: number;
  onTogglePlay: () => void;
  onDuration: (durationSec: number) => void;
  onSeekReset: () => void;
  onPlayingStarted: () => void;
  onEnded: (durationSec?: number) => void;
}) {
  const {
    videoRef,
    src,
    youtube,
    hasHtmlVideo,
    isPlaying,
    isMuted,
    playbackSpeed,
    initialPositionSec,
    initialDurationSec,
  } = options;

  const callbacksRef = useRef(options);
  const initialPosRef = useRef(initialPositionSec);

  const [seconds, setSeconds] = useState(
    hasHtmlVideo ? initialPositionSec : 522,
  );
  const [totalSeconds, setTotalSeconds] = useState(
    hasHtmlVideo ? initialDurationSec : MOCK_TOTAL_SECONDS,
  );

  useEffect(() => {
    callbacksRef.current = options;
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!hasHtmlVideo || !video) return;
    const onTime = () => setSeconds(Math.floor(video.currentTime));
    const onMeta = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const dur = Math.floor(video.duration);
      setTotalSeconds(dur);
      callbacksRef.current.onDuration(dur);
      const resumeAt = initialPosRef.current;
      if (resumeAt >= 5 && resumeAt < dur - 10) {
        callbacksRef.current.onSeekReset();
        video.currentTime = resumeAt;
        setSeconds(resumeAt);
      }
    };
    const onSeeking = () => callbacksRef.current.onSeekReset();
    const onPlay = () => callbacksRef.current.onPlayingStarted();
    const onEnded = () => {
      if (callbacksRef.current.isPlaying) callbacksRef.current.onTogglePlay();
      const dur =
        Number.isFinite(video.duration) && video.duration > 0
          ? Math.floor(video.duration)
          : undefined;
      callbacksRef.current.onEnded(dur);
    };
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("seeking", onSeeking);
    video.addEventListener("play", onPlay);
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("seeking", onSeeking);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("ended", onEnded);
    };
  }, [videoRef, hasHtmlVideo, src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!hasHtmlVideo || !video) return;
    video.muted = isMuted;
    video.playbackRate = playbackSpeed;
    if (isPlaying) void video.play().catch(() => undefined);
    else video.pause();
    return () => video.pause();
  }, [videoRef, hasHtmlVideo, isPlaying, isMuted, playbackSpeed, src]);

  useEffect(() => {
    if (hasHtmlVideo || youtube || !isPlaying) return;
    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev >= totalSeconds) {
          if (callbacksRef.current.isPlaying) {
            callbacksRef.current.onTogglePlay();
          }
          callbacksRef.current.onEnded(totalSeconds);
          return totalSeconds;
        }
        return prev + 1;
      });
    }, 1000 / playbackSpeed);
    return () => clearInterval(interval);
  }, [hasHtmlVideo, youtube, isPlaying, playbackSpeed, totalSeconds]);

  const skipBy = (delta: number) => {
    callbacksRef.current.onSeekReset();
    if (hasHtmlVideo && videoRef.current) {
      const next = Math.min(
        totalSeconds,
        Math.max(0, videoRef.current.currentTime + delta),
      );
      videoRef.current.currentTime = next;
      setSeconds(Math.floor(next));
      return;
    }
    setSeconds((prev) => Math.min(totalSeconds, Math.max(0, prev + delta)));
  };

  const seekToClientX = (clientX: number, target: HTMLElement) => {
    if (totalSeconds <= 0) return;
    callbacksRef.current.onSeekReset();
    const rect = target.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const next = Math.round(ratio * totalSeconds);
    if (hasHtmlVideo && videoRef.current) {
      videoRef.current.currentTime = next;
    }
    setSeconds(next);
  };

  const restart = () => {
    callbacksRef.current.onSeekReset();
    if (hasHtmlVideo && videoRef.current) videoRef.current.currentTime = 0;
    setSeconds(0);
    callbacksRef.current.onPlayingStarted();
    if (!callbacksRef.current.isPlaying) callbacksRef.current.onTogglePlay();
  };

  return {
    seconds,
    totalSeconds,
    skipBy,
    seekToClientX,
    restart,
  };
}
