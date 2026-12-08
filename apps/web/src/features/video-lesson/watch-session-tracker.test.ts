import { describe, expect, it } from "vitest";
import {
  computeWatchedPercent,
  isVideoWatchComplete,
  mergeWatchRanges,
  uniqueWatchedSeconds,
} from "@repo/contracts";
import { WatchSessionTracker } from "./watch-session-tracker";

describe("watch-ranges and WatchSessionTracker anti-skip enforcement", () => {
  it("merges overlapping ranges and computes strict floored percentages", () => {
    const merged = mergeWatchRanges(
      [
        [0, 30],
        [25, 60],
        [60, 90],
        [120, 150],
      ],
      100,
    );
    expect(merged).toEqual([[0, 90]]);
    expect(uniqueWatchedSeconds(merged, 100)).toBe(90);
    expect(computeWatchedPercent(89, 100)).toBe(89);
    expect(isVideoWatchComplete(89, 100)).toBe(false);
    expect(computeWatchedPercent(90, 100)).toBe(90);
    expect(isVideoWatchComplete(90, 100)).toBe(true);
    // 570 / 634 = 89.90% -> floors to 89% (not complete); 571 / 634 = 90.06% -> complete.
    expect(computeWatchedPercent(570, 634)).toBe(89);
    expect(isVideoWatchComplete(570, 634)).toBe(false);
    expect(computeWatchedPercent(571, 634)).toBe(90);
    expect(isVideoWatchComplete(571, 634)).toBe(true);
  });

  it("blocks completion when student drags straight to the end and video ends", () => {
    const tracker = new WatchSessionTracker({ initialDurationSec: 600 });
    let now = 10_000;

    // Student starts at 0s, immediately drags to 590s, then plays 590..600.
    tracker.recordSample(0, now, 1);
    tracker.notifySeek();
    for (let pos = 590; pos <= 600; pos += 1) {
      now += 1000;
      const step = tracker.recordSample(pos, now, 1);
      expect(step.reachedThreshold).toBe(false);
    }

    const ended = tracker.handleEnded(600);
    expect(ended.completed).toBe(false);
    expect(ended.shouldFireComplete).toBe(false);
    expect(ended.snapshot.watchedRanges).toEqual([[590, 600]]);
    expect(ended.snapshot.uniqueWatchedSec).toBe(10);
    expect(ended.snapshot.watchedPercent).toBe(1);
  });

  it("rejects sudden forward jumps even if notifySeek was bypassed", () => {
    const tracker = new WatchSessionTracker({ initialDurationSec: 600 });
    tracker.recordSample(5, 1000, 1);
    tracker.recordSample(6, 2000, 1);
    // Sudden jump from 6s to 595s in 500ms without notifySeek.
    const jump = tracker.recordSample(595, 2500, 1);
    expect(jump.changed).toBe(false);
    expect(jump.reachedThreshold).toBe(false);
    expect(jump.snapshot.uniqueWatchedSec).toBe(1);
  });

  it("does not allow looping the first 30s repeatedly to hit 90%", () => {
    const tracker = new WatchSessionTracker({ initialDurationSec: 600 });
    let now = 1000;
    for (let loop = 0; loop < 10; loop += 1) {
      tracker.notifySeek();
      for (let pos = 0; pos <= 30; pos += 1) {
        now += 1000;
        const step = tracker.recordSample(pos, now, 1);
        expect(step.reachedThreshold).toBe(false);
      }
    }
    const snap = tracker.snapshot();
    expect(snap.watchedRanges).toEqual([[0, 30]]);
    expect(snap.uniqueWatchedSec).toBe(30);
    expect(snap.watchedPercent).toBe(5);
    expect(snap.thresholdMet).toBe(false);
  });

  it("completes fairly at 90% unique coverage including 2x speed and multi-session resume", () => {
    // Session 1: watch 0..300 at 2x speed (500ms ticks advancing 1s each).
    const first = new WatchSessionTracker({ initialDurationSec: 600 });
    let now = 1000;
    for (let pos = 0; pos <= 300; pos += 1) {
      first.recordSample(pos, now, 2);
      now += 500;
    }
    first.notifyPause();
    expect(first.snapshot().watchedPercent).toBe(50);
    expect(first.snapshot().thresholdMet).toBe(false);

    // Session 2: reload with persisted [[0, 300]], seek to 300, watch to 540.
    const resumed = new WatchSessionTracker({
      initialRanges: first.snapshot().watchedRanges,
      initialDurationSec: 600,
    });
    resumed.notifySeek();
    let triggered = false;
    for (let pos = 300; pos <= 545; pos += 1) {
      now += 1000;
      const step = resumed.recordSample(pos, now, 1);
      if (step.reachedThreshold) triggered = true;
    }
    expect(triggered).toBe(true);
    const payload = resumed.buildCompletionPayload(545);
    expect(payload.durationSec).toBe(600);
    expect(payload.watchedPercent).toBeGreaterThanOrEqual(90);
    expect(payload.watchedRanges).toEqual([[0, 545]]);
  });

  it("pauses tracking while browser tab is hidden", () => {
    const tracker = new WatchSessionTracker({ initialDurationSec: 100 });
    tracker.recordSample(0, 1000, 1, false);
    tracker.recordSample(1, 2000, 1, false);
    tracker.recordSample(2, 3000, 1, true);
    tracker.recordSample(50, 4000, 1, true);
    expect(tracker.snapshot().uniqueWatchedSec).toBe(1);
  });
});
