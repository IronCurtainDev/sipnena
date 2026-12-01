import { useEffect, useRef, useState } from "react";
import {
  fetchYoutubeDurationSeconds,
  parseYoutubeVideoId,
} from "@/lib/youtube";

export type YoutubeDurationStatus = "idle" | "loading" | "ready" | "error";

interface DurationResult {
  videoId: string;
  status: "ready" | "error";
}

/**
 * Detects a lesson's length from its YouTube link. Runs once per video id, so
 * a manually corrected duration is not overwritten on every edit.
 */
export function useYoutubeDuration(
  rawUrl: string,
  onDetected: (minutes: number) => void,
): YoutubeDurationStatus {
  const [result, setResult] = useState<DurationResult | null>(null);
  const onDetectedRef = useRef(onDetected);
  const videoId = parseYoutubeVideoId(rawUrl);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    if (!videoId) return;

    const controller = new AbortController();
    fetchYoutubeDurationSeconds(`https://www.youtube.com/watch?v=${videoId}`, {
      signal: controller.signal,
    })
      .then((seconds) => {
        if (controller.signal.aborted) return;
        if (!seconds || seconds <= 0) {
          setResult({ videoId, status: "error" });
          return;
        }
        onDetectedRef.current(Math.max(1, Math.round(seconds / 60)));
        setResult({ videoId, status: "ready" });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({ videoId, status: "error" });
        }
      });

    return () => controller.abort();
  }, [videoId]);

  if (!videoId) return "idle";
  return result?.videoId === videoId ? result.status : "loading";
}
