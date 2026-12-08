import { useEffect, useRef, useState, type RefObject } from "react";
import {
  loadYoutubeIframeApi,
  YOUTUBE_LESSON_PLAYER_VARS,
  type YoutubePlayer,
} from "@/lib/youtube";

/** Manages the YouTube IFrame player instance, playback state, and time display. */
export function useYoutubePlayer(options: {
  videoId: string | null;
  mountRef: RefObject<HTMLDivElement | null>;
  isPlaying: boolean;
  initialPositionSec: number;
  initialDurationSec: number;
  onTogglePlay: () => void;
  onDuration: (durationSec: number) => void;
  onSeekReset: () => void;
  onPlayingStarted: () => void;
  onEnded: (durationSec?: number) => void;
}) {
  const {
    videoId,
    mountRef,
    isPlaying,
    initialPositionSec,
    initialDurationSec,
  } = options;
  const playerRef = useRef<YoutubePlayer | null>(null);
  const callbacksRef = useRef(options);
  const initialPosRef = useRef(initialPositionSec);

  const [ready, setReady] = useState(false);
  const [ytPlaying, setYtPlaying] = useState(false);
  const [seconds, setSeconds] = useState(initialPositionSec);
  const [totalSeconds, setTotalSeconds] = useState(initialDurationSec);
  const [qualityLevels, setQualityLevels] = useState<string[]>([]);
  const [currentQuality, setCurrentQuality] = useState("auto");
  const [resumedBanner, setResumedBanner] = useState(initialPositionSec >= 5);

  useEffect(() => {
    callbacksRef.current = options;
  });

  useEffect(() => {
    if (!videoId || !mountRef.current) return;
    let cancelled = false;
    const host = mountRef.current;
    const el = document.createElement("div");
    host.appendChild(el);

    void loadYoutubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(el, {
          videoId,
          width: "100%",
          height: "100%",
          host: "https://www.youtube-nocookie.com",
          playerVars: {
            ...YOUTUBE_LESSON_PLAYER_VARS,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              playerRef.current = event.target;
              setReady(true);
              const dur = Math.floor(event.target.getDuration() || 0);
              if (dur > 0) {
                setTotalSeconds(dur);
                callbacksRef.current.onDuration(dur);
              }
              const resumeAt = initialPosRef.current;
              if (resumeAt >= 5 && (dur === 0 || resumeAt < dur - 10)) {
                callbacksRef.current.onSeekReset();
                event.target.seekTo(resumeAt, true);
                setSeconds(resumeAt);
              } else {
                setResumedBanner(false);
              }
              const levels = event.target.getAvailableQualityLevels?.() ?? [];
              if (levels.length > 0) setQualityLevels(levels);
              const q = event.target.getPlaybackQuality?.();
              if (q) setCurrentQuality(q);
              if (callbacksRef.current.isPlaying) event.target.playVideo();
              else event.target.pauseVideo();
            },
            onStateChange: (event) => {
              const levels = event.target.getAvailableQualityLevels?.() ?? [];
              if (levels.length > 0) setQualityLevels(levels);
              const q = event.target.getPlaybackQuality?.();
              if (q) setCurrentQuality(q);
              const playingNow = event.data === YT.PlayerState.PLAYING;
              setYtPlaying(playingNow);
              if (playingNow) callbacksRef.current.onPlayingStarted();
              if (event.data === YT.PlayerState.ENDED) {
                const dur = Math.floor(event.target.getDuration() || 0);
                if (dur > 0) setTotalSeconds(dur);
                if (callbacksRef.current.isPlaying) {
                  callbacksRef.current.onTogglePlay();
                }
                callbacksRef.current.onEnded(dur || undefined);
              }
            },
            onPlaybackQualityChange: (event) => {
              if (event.data) setCurrentQuality(event.data);
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      try {
        playerRef.current?.stopVideo();
        playerRef.current?.destroy();
      } catch {
        /* player may already be gone */
      }
      playerRef.current = null;
      setReady(false);
      setYtPlaying(false);
      host.innerHTML = "";
    };
  }, [videoId, mountRef]);

  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player) return;
    if (isPlaying) player.playVideo();
    else player.pauseVideo();
  }, [isPlaying, ready]);

  useEffect(() => {
    if (!ready) return;
    const tick = () => {
      const player = playerRef.current;
      if (!player) return;
      setSeconds(Math.floor(player.getCurrentTime() || 0));
      const dur = Math.floor(player.getDuration() || 0);
      if (dur > 0) {
        setTotalSeconds(dur);
        callbacksRef.current.onDuration(dur);
      }
    };
    tick();
    if (!isPlaying) return;
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [ready, isPlaying]);

  return {
    playerRef,
    ready,
    ytPlaying,
    seconds,
    setSeconds,
    totalSeconds,
    qualityLevels,
    currentQuality,
    setCurrentQuality,
    resumedBanner,
    setResumedBanner,
  };
}
