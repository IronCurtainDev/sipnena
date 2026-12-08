import { useCallback, useEffect, useRef, useState } from "react";
import {
  computeWatchedPercent,
  uniqueWatchedSeconds,
  type WatchRange,
} from "@repo/contracts";
import {
  WatchSessionTracker,
  type WatchCoverageSnapshot,
  type WatchProgressPayload,
} from "./watch-session-tracker";

export type { WatchCoverageSnapshot, WatchProgressPayload };
export {
  isTypingTarget,
  useFullscreenShell,
  usePlayerShortcuts,
} from "./use-player-controls";

export function toWatchProgressApiFields(payload?: WatchProgressPayload) {
  if (!payload) return {};
  return {
    lastPositionSec: payload.positionSec,
    watchedDeltaSec: payload.deltaSec,
    ...(payload.durationSec > 0 ? { durationSec: payload.durationSec } : {}),
    ...(payload.watchedRanges.length > 0
      ? { watchedRanges: payload.watchedRanges }
      : {}),
  };
}

/** Tracks genuine contiguous video playback and enforces >= 90% coverage. */
export function useWatchTracker(options: {
  lessonKey: string;
  isPlaying: boolean;
  currentSec: number;
  durationSec: number;
  playbackRate?: number;
  getExactPosition?: () => number | null;
  initialWatchedRanges?: WatchRange[];
  initialDurationSec?: number;
  initiallyCompleted?: boolean;
  onProgressReport?: (payload: WatchProgressPayload) => void;
  onThresholdReached?: (payload: WatchProgressPayload) => void;
  onIncompleteEnd?: (watchedPercent: number) => void;
  onCoverageChange?: (snapshot: WatchCoverageSnapshot) => void;
}) {
  const {
    lessonKey,
    isPlaying,
    currentSec,
    durationSec,
    playbackRate = 1,
    initialWatchedRanges,
    initialDurationSec,
    initiallyCompleted,
  } = options;

  const [tracker] = useState(
    () =>
      new WatchSessionTracker({
        initialRanges: initialWatchedRanges,
        initialDurationSec: initialDurationSec ?? durationSec,
        initiallyCompleted,
      }),
  );

  const posRef = useRef(currentSec);
  const rateRef = useRef(playbackRate);
  const getPosRef = useRef(options.getExactPosition);
  const reportRef = useRef(options.onProgressReport);
  const thresholdRef = useRef(options.onThresholdReached);
  const incompleteRef = useRef(options.onIncompleteEnd);
  const coverageRef = useRef(options.onCoverageChange);

  const effDuration = durationSec || initialDurationSec || 0;
  const persistedPercent = computeWatchedPercent(
    uniqueWatchedSeconds(initialWatchedRanges ?? [], effDuration || null),
    effDuration || null,
  );
  const [livePercent, setLivePercent] = useState(persistedPercent);
  const watchedPercent = Math.max(livePercent, persistedPercent);

  useEffect(() => {
    posRef.current = currentSec;
    rateRef.current = playbackRate;
    getPosRef.current = options.getExactPosition;
  }, [currentSec, playbackRate, options.getExactPosition]);

  useEffect(() => {
    reportRef.current = options.onProgressReport;
    thresholdRef.current = options.onThresholdReached;
    incompleteRef.current = options.onIncompleteEnd;
    coverageRef.current = options.onCoverageChange;
  }, [
    options.onProgressReport,
    options.onThresholdReached,
    options.onIncompleteEnd,
    options.onCoverageChange,
  ]);

  useEffect(() => {
    if (
      (initialWatchedRanges && initialWatchedRanges.length > 0) ||
      (initialDurationSec && initialDurationSec > 0) ||
      initiallyCompleted
    ) {
      tracker.seedRanges(
        initialWatchedRanges ?? [],
        initialDurationSec ?? durationSec,
        initiallyCompleted,
      );
    }
  }, [
    tracker,
    initialWatchedRanges,
    initialDurationSec,
    durationSec,
    initiallyCompleted,
  ]);

  const publishSnapshot = useCallback((snap: WatchCoverageSnapshot) => {
    setLivePercent(snap.watchedPercent);
    coverageRef.current?.(snap);
  }, []);

  const notifyDuration = useCallback(
    (nextDurationSec: number) => {
      if (!nextDurationSec || nextDurationSec <= 0) return;
      publishSnapshot(tracker.setDuration(nextDurationSec));
    },
    [tracker, publishSnapshot],
  );

  const flush = useCallback(
    (minDelta: number, keepalive = false) => {
      const pos = getPosRef.current?.() ?? posRef.current;
      const payload = tracker.consumeFlushPayload(minDelta, pos, keepalive);
      if (payload) reportRef.current?.(payload);
    },
    [tracker],
  );

  const notifySeek = useCallback(() => {
    tracker.notifySeek();
  }, [tracker]);

  const sampleOnce = useCallback(() => {
    const exactPos = getPosRef.current?.() ?? posRef.current;
    const hidden =
      typeof document !== "undefined" && document.visibilityState === "hidden";
    const result = tracker.recordSample(
      exactPos,
      Date.now(),
      rateRef.current,
      hidden,
    );
    if (result.changed) publishSnapshot(result.snapshot);
    if (result.reachedThreshold) {
      publishSnapshot(result.snapshot);
      thresholdRef.current?.(tracker.buildCompletionPayload(exactPos));
      return;
    }
    flush(15, false);
  }, [tracker, flush, publishSnapshot]);

  const handleEnded = useCallback(
    (finalDurationSec?: number) => {
      const result = tracker.handleEnded(finalDurationSec);
      publishSnapshot(result.snapshot);
      if (result.completed) {
        if (result.shouldFireComplete) {
          thresholdRef.current?.(
            tracker.buildCompletionPayload(finalDurationSec ?? posRef.current),
          );
        } else {
          flush(1, false);
        }
        return;
      }
      flush(1, false);
      incompleteRef.current?.(result.snapshot.watchedPercent);
    },
    [tracker, flush, publishSnapshot],
  );

  useEffect(() => {
    if (!isPlaying) {
      tracker.notifyPause();
      flush(3, false);
      return;
    }
    sampleOnce();
    const id = window.setInterval(sampleOnce, 500);
    return () => window.clearInterval(id);
  }, [tracker, isPlaying, lessonKey, flush, sampleOnce]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        tracker.notifyPause();
        flush(3, true);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      tracker.notifyPause();
      flush(3, true);
    };
  }, [tracker, lessonKey, flush]);

  return { watchedPercent, notifyDuration, notifySeek, handleEnded };
}
