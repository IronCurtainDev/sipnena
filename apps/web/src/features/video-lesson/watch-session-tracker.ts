import {
  computeWatchedPercent,
  isVideoWatchComplete,
  mergeWatchRanges,
  uniqueWatchedSeconds,
  type WatchRange,
} from "@repo/contracts";

export interface WatchProgressPayload {
  positionSec: number;
  deltaSec: number;
  durationSec: number;
  watchedRanges: WatchRange[];
  watchedPercent: number;
  keepalive?: boolean;
}

export interface WatchCoverageSnapshot {
  watchedPercent: number;
  uniqueWatchedSec: number;
  durationSec: number;
  watchedRanges: WatchRange[];
  thresholdMet: boolean;
}

const MAX_WALL_GAP_SEC = 5;
const STALL_RESET_SEC = 2.5;
const MAX_SINGLE_STEP_SEC = 8;

/**
 * Tracks genuinely watched contiguous video intervals.
 * Scrubbing, jumping, or looping a short clip cannot inflate unique coverage.
 */
export class WatchSessionTracker {
  private ranges: WatchRange[];
  private pendingRanges: WatchRange[] = [];
  private pendingDeltaSec = 0;
  private durationSec: number;
  private anchorPos: number | null = null;
  private lastPos: number | null = null;
  private lastSampleMs: number | null = null;
  private thresholdFired: boolean;

  constructor(options?: {
    initialRanges?: ReadonlyArray<readonly [number, number]>;
    initialDurationSec?: number;
    initiallyCompleted?: boolean;
  }) {
    const dur = options?.initialDurationSec ?? 0;
    this.durationSec = Number.isFinite(dur) && dur > 0 ? Math.floor(dur) : 0;
    this.ranges = mergeWatchRanges(
      options?.initialRanges ?? [],
      this.durationSec > 0 ? this.durationSec : null,
    );
    this.thresholdFired = Boolean(options?.initiallyCompleted);
  }

  /** Merges persisted server ranges without marking them as unsent deltas. */
  seedRanges(
    ranges: ReadonlyArray<readonly [number, number]>,
    durationSec?: number | null,
    completed?: boolean,
  ): WatchCoverageSnapshot {
    if (durationSec && Number.isFinite(durationSec) && durationSec > 0) {
      this.durationSec = Math.max(this.durationSec, Math.floor(durationSec));
    }
    if (ranges.length > 0) {
      this.ranges = mergeWatchRanges(
        [...this.ranges, ...ranges],
        this.durationSec > 0 ? this.durationSec : null,
      );
    }
    if (completed) this.thresholdFired = true;
    return this.snapshot();
  }

  setDuration(durationSec: number): WatchCoverageSnapshot {
    if (Number.isFinite(durationSec) && durationSec > 0) {
      const next = Math.floor(durationSec);
      if (next !== this.durationSec) {
        this.durationSec = next;
        this.ranges = mergeWatchRanges(this.ranges, this.durationSec);
        this.pendingRanges = mergeWatchRanges(
          this.pendingRanges,
          this.durationSec,
        );
      }
    }
    return this.snapshot();
  }

  /** Resets contiguous tracking before a seek so skipped seconds never count. */
  notifySeek(): void {
    this.commitPartial(1);
    this.resetCursor();
  }

  /** Commits any trailing continuous playback segment on pause or tab hide. */
  notifyPause(): void {
    this.commitPartial(0.5);
    this.resetCursor();
  }

  /** Records a live playhead sample while the player is actively playing. */
  recordSample(
    posSec: number,
    nowMs: number,
    playbackRate = 1,
    tabHidden = false,
  ): {
    changed: boolean;
    reachedThreshold: boolean;
    snapshot: WatchCoverageSnapshot;
  } {
    const unchanged = () => ({
      changed: false,
      reachedThreshold: false,
      snapshot: this.snapshot(),
    });
    if (tabHidden || !Number.isFinite(posSec) || posSec < 0) {
      this.notifyPause();
      return unchanged();
    }

    const pos =
      this.durationSec > 0 ? Math.min(posSec, this.durationSec) : posSec;
    if (
      this.lastPos === null ||
      this.lastSampleMs === null ||
      this.anchorPos === null
    ) {
      this.anchorAt(pos, nowMs);
      return unchanged();
    }

    const dtWallSec = (nowMs - this.lastSampleMs) / 1000;
    const deltaPos = pos - this.lastPos;
    if (dtWallSec <= 0 || dtWallSec > MAX_WALL_GAP_SEC || deltaPos < 0) {
      this.anchorAt(pos, nowMs);
      return unchanged();
    }
    if (deltaPos === 0) {
      if (dtWallSec >= STALL_RESET_SEC) this.lastSampleMs = nowMs;
      return unchanged();
    }

    const safeRate = Math.min(2.2, Math.max(0.5, playbackRate || 1));
    const maxLegitDelta = Math.min(
      MAX_SINGLE_STEP_SEC,
      Math.max(2.2, dtWallSec * safeRate * 1.45 + 1.0),
    );
    if (deltaPos > maxLegitDelta) {
      this.anchorAt(pos, nowMs);
      return unchanged();
    }

    this.lastPos = pos;
    this.lastSampleMs = nowMs;
    this.pendingDeltaSec += Math.min(dtWallSec, MAX_WALL_GAP_SEC);

    let changed = false;
    if (pos - this.anchorPos >= 1) {
      const start = Math.floor(this.anchorPos);
      const end = Math.floor(pos);
      if (end > start) {
        this.addRange([start, end]);
        this.anchorPos = end;
        changed = true;
      }
    }

    const snap = this.snapshot();
    const reachedThreshold = !this.thresholdFired && snap.thresholdMet;
    if (reachedThreshold) this.thresholdFired = true;
    return { changed, reachedThreshold, snapshot: snap };
  }

  /** Evaluates true coverage when ENDED fires. Never auto-passes on scrub. */
  handleEnded(durationSec?: number): {
    completed: boolean;
    shouldFireComplete: boolean;
    snapshot: WatchCoverageSnapshot;
  } {
    if (durationSec && durationSec > 0) this.setDuration(durationSec);
    if (
      this.anchorPos !== null &&
      this.lastPos !== null &&
      this.durationSec > 0 &&
      this.durationSec - this.lastPos <= 3.5
    ) {
      const start = Math.floor(this.anchorPos);
      if (this.durationSec > start) this.addRange([start, this.durationSec]);
    } else {
      this.commitPartial(0.5);
    }
    this.resetCursor();

    const snap = this.snapshot();
    if (!snap.thresholdMet) {
      return { completed: false, shouldFireComplete: false, snapshot: snap };
    }
    const shouldFireComplete = !this.thresholdFired;
    this.thresholdFired = true;
    return { completed: true, shouldFireComplete, snapshot: snap };
  }

  consumeFlushPayload(
    minDeltaSec: number,
    positionSec: number,
    keepalive = false,
  ): WatchProgressPayload | null {
    const roundedDelta = Math.round(this.pendingDeltaSec);
    if (roundedDelta < minDeltaSec) return null;
    const cap = this.durationSec > 0 ? this.durationSec : null;
    const rangesToSend = mergeWatchRanges(this.pendingRanges, cap);
    if (roundedDelta <= 0 && rangesToSend.length === 0) return null;
    this.pendingDeltaSec = 0;
    this.pendingRanges = [];
    return {
      positionSec: Math.max(0, Math.floor(positionSec)),
      deltaSec: Math.max(0, roundedDelta),
      durationSec: this.durationSec,
      watchedRanges: rangesToSend,
      watchedPercent: this.snapshot().watchedPercent,
      keepalive,
    };
  }

  buildCompletionPayload(positionSec: number): WatchProgressPayload {
    const roundedDelta = Math.max(0, Math.round(this.pendingDeltaSec));
    this.pendingDeltaSec = 0;
    this.pendingRanges = [];
    const snap = this.snapshot();
    return {
      positionSec: Math.max(0, Math.floor(positionSec)),
      deltaSec: roundedDelta,
      durationSec: this.durationSec,
      watchedRanges: snap.watchedRanges,
      watchedPercent: snap.watchedPercent,
    };
  }

  snapshot(): WatchCoverageSnapshot {
    const cap = this.durationSec > 0 ? this.durationSec : null;
    const uniqueWatchedSec = uniqueWatchedSeconds(this.ranges, cap);
    const watchedPercent = computeWatchedPercent(uniqueWatchedSec, cap);
    return {
      watchedPercent,
      uniqueWatchedSec,
      durationSec: this.durationSec,
      watchedRanges: this.ranges,
      thresholdMet: isVideoWatchComplete(uniqueWatchedSec, cap),
    };
  }

  private anchorAt(pos: number, nowMs: number): void {
    this.anchorPos = pos;
    this.lastPos = pos;
    this.lastSampleMs = nowMs;
  }

  private commitPartial(minSpanSec: number): void {
    if (this.anchorPos === null || this.lastPos === null) return;
    if (this.lastPos - this.anchorPos < minSpanSec) return;
    const start = Math.floor(this.anchorPos);
    const end = Math.ceil(this.lastPos);
    if (end > start) {
      this.addRange([start, end]);
      this.anchorPos = end;
    }
  }

  private addRange(range: WatchRange): void {
    const cap = this.durationSec > 0 ? this.durationSec : null;
    this.ranges = mergeWatchRanges([...this.ranges, range], cap);
    this.pendingRanges = mergeWatchRanges([...this.pendingRanges, range], cap);
  }

  private resetCursor(): void {
    this.anchorPos = null;
    this.lastPos = null;
    this.lastSampleMs = null;
  }
}
