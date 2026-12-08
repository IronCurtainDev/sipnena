import { z } from "zod";

export const VIDEO_COMPLETION_THRESHOLD_PERCENT = 90;
const MAX_VIDEO_SECONDS = 86_400;
const MAX_WATCH_RANGES = 200;

export const watchRangeTupleSchema = z
  .tuple([
    z.number().int().min(0).max(MAX_VIDEO_SECONDS),
    z.number().int().min(1).max(MAX_VIDEO_SECONDS),
  ])
  .refine(([start, end]) => end > start, "Watch range end must exceed start");

export const watchRangesSchema = z
  .array(watchRangeTupleSchema)
  .max(MAX_WATCH_RANGES);

export type WatchRange = [number, number];

/** Normalizes, clamps, sorts, and merges overlapping/adjacent watched ranges. */
export function mergeWatchRanges(
  ranges: ReadonlyArray<readonly [number, number]>,
  maxDurationSec?: number | null,
): WatchRange[] {
  const cap =
    maxDurationSec && Number.isFinite(maxDurationSec) && maxDurationSec > 0
      ? Math.floor(maxDurationSec)
      : MAX_VIDEO_SECONDS;

  const cleaned: WatchRange[] = [];
  for (const pair of ranges) {
    if (!Array.isArray(pair) || pair.length !== 2) continue;
    const rawStart = Number(pair[0]);
    const rawEnd = Number(pair[1]);
    if (!Number.isFinite(rawStart) || !Number.isFinite(rawEnd)) continue;
    const start = Math.max(0, Math.min(cap, Math.floor(rawStart)));
    const end = Math.max(0, Math.min(cap, Math.ceil(rawEnd)));
    if (end > start) cleaned.push([start, end]);
  }

  if (cleaned.length === 0) return [];
  cleaned.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const merged: WatchRange[] = [cleaned[0]!];
  for (let i = 1; i < cleaned.length; i += 1) {
    const [start, end] = cleaned[i]!;
    const last = merged[merged.length - 1]!;
    if (start <= last[1]) {
      if (end > last[1]) last[1] = end;
    } else {
      merged.push([start, end]);
    }
  }

  if (merged.length <= MAX_WATCH_RANGES) return merged;
  return merged
    .sort((a, b) => b[1] - b[0] - (a[1] - a[0]))
    .slice(0, MAX_WATCH_RANGES)
    .sort((a, b) => a[0] - b[0]);
}

/** Parses serialized watch ranges JSON safely into merged integer tuples. */
export function parseWatchRangesJson(
  raw: string | null | undefined,
  maxDurationSec?: number | null,
): WatchRange[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const tuples: WatchRange[] = [];
    for (const item of parsed) {
      if (
        Array.isArray(item) &&
        item.length === 2 &&
        typeof item[0] === "number" &&
        typeof item[1] === "number"
      ) {
        tuples.push([item[0], item[1]]);
      }
    }
    return mergeWatchRanges(tuples, maxDurationSec);
  } catch {
    return [];
  }
}

/** Counts total unique watched seconds across merged ranges. */
export function uniqueWatchedSeconds(
  ranges: ReadonlyArray<readonly [number, number]>,
  maxDurationSec?: number | null,
): number {
  const merged = mergeWatchRanges(ranges, maxDurationSec);
  let total = 0;
  for (const [start, end] of merged) {
    total += end - start;
  }
  return total;
}

/** Floors unique watched coverage percentage so 90% matches strict >= 90% completion. */
export function computeWatchedPercent(
  uniqueSec: number,
  durationSec: number | null | undefined,
): number {
  if (!durationSec || !Number.isFinite(durationSec) || durationSec <= 0) {
    return 0;
  }
  const safeUnique = Math.max(0, Math.floor(uniqueSec));
  const safeDuration = Math.floor(durationSec);
  if (safeDuration <= 0) return 0;
  return Math.min(100, Math.floor((safeUnique * 100) / safeDuration));
}

export function isVideoWatchComplete(
  uniqueSec: number,
  durationSec: number | null | undefined,
): boolean {
  return (
    computeWatchedPercent(uniqueSec, durationSec) >=
    VIDEO_COMPLETION_THRESHOLD_PERCENT
  );
}
