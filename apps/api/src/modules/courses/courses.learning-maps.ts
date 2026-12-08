import {
  computeWatchedPercent,
  isVideoWatchComplete,
  mergeWatchRanges,
  parseWatchRangesJson,
  uniqueWatchedSeconds,
  VIDEO_COMPLETION_THRESHOLD_PERCENT,
  type UpsertCourseProgressRequest,
  type WatchRange,
} from "@repo/contracts";
import {
  courseAssignmentSubmission,
  courseProgress,
} from "../../db/schema/courses-ops";
import { AppError } from "../../lib/errors";

export function mapProgress(
  row: typeof courseProgress.$inferSelect,
  fallbackDurationSec?: number | null,
) {
  let quizAttempts: Record<string, unknown>[] = [];
  try {
    const parsed: unknown = JSON.parse(row.quizAttemptsJson);
    if (Array.isArray(parsed)) {
      quizAttempts = parsed.filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object",
      );
    }
  } catch {
    quizAttempts = [];
  }
  const effectiveDurationSec =
    row.videoDurationSec ?? fallbackDurationSec ?? null;
  const watchedRanges = parseWatchRangesJson(
    row.watchedRangesJson,
    effectiveDurationSec,
  );
  const uniqueSec = uniqueWatchedSeconds(watchedRanges, effectiveDurationSec);
  const watchedPercent = computeWatchedPercent(uniqueSec, effectiveDurationSec);
  return {
    id: row.id,
    studentUserId: row.studentUserId,
    courseId: row.courseId,
    lessonId: row.lessonId,
    status: row.status as "not-started" | "in-progress" | "completed",
    watchedSec: row.watchedSec,
    lastPositionSec: row.lastPositionSec,
    videoDurationSec: row.videoDurationSec,
    watchedRanges,
    watchedPercent,
    viewCount: row.viewCount,
    firstStartedAt: row.firstStartedAt,
    completedAt: row.completedAt,
    studentNotes: row.studentNotes,
    quizAttempts,
    updatedAt: row.updatedAt,
  };
}

/** Merges watched ranges and enforces >= 90% real coverage on video completions. */
export function resolveVideoWatchUpdate(options: {
  lessonKind: string;
  lessonDurationMin: number | null;
  existing: typeof courseProgress.$inferSelect | undefined;
  input: UpsertCourseProgressRequest;
  wasCompleted: boolean;
  nextStatus: "not-started" | "in-progress" | "completed";
}): {
  videoDurationSec: number | null;
  watchedRanges: WatchRange[];
  watchedRangesJson: string;
  uniqueSec: number;
  watchedPercent: number;
} {
  const {
    lessonKind,
    lessonDurationMin,
    existing,
    input,
    wasCompleted,
    nextStatus,
  } = options;
  const prevDuration = existing?.videoDurationSec ?? null;
  const videoDurationSec =
    input.durationSec && input.durationSec > 0
      ? prevDuration && prevDuration > 0
        ? Math.max(prevDuration, input.durationSec)
        : input.durationSec
      : prevDuration;
  const effectiveDurationSec =
    videoDurationSec ??
    (lessonDurationMin && lessonDurationMin > 0
      ? lessonDurationMin * 60
      : null);

  const existingRanges = parseWatchRangesJson(
    existing?.watchedRangesJson,
    effectiveDurationSec,
  );
  const watchedRanges = input.watchedRanges
    ? mergeWatchRanges(
        [...existingRanges, ...input.watchedRanges],
        effectiveDurationSec,
      )
    : existingRanges;
  const uniqueSec = uniqueWatchedSeconds(watchedRanges, effectiveDurationSec);
  const watchedPercent = computeWatchedPercent(uniqueSec, effectiveDurationSec);

  if (lessonKind === "video" && !wasCompleted && nextStatus === "completed") {
    if (!isVideoWatchComplete(uniqueSec, effectiveDurationSec)) {
      throw new AppError(
        "VALIDATION_ERROR",
        `Watch at least ${VIDEO_COMPLETION_THRESHOLD_PERCENT}% of this video before marking it complete (${watchedPercent}% watched so far).`,
        400,
      );
    }
  }

  return {
    videoDurationSec,
    watchedRanges,
    watchedRangesJson: JSON.stringify(watchedRanges),
    uniqueSec,
    watchedPercent,
  };
}

export function appendQuizAttempt(
  existingJson: string,
  attempt: Record<string, unknown>,
) {
  let attempts: Record<string, unknown>[] = [];
  try {
    const parsed: unknown = JSON.parse(existingJson);
    if (Array.isArray(parsed)) {
      attempts = parsed.filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object",
      );
    }
  } catch {
    attempts = [];
  }
  return JSON.stringify([attempt, ...attempts]);
}

export function mapSubmission(
  row: typeof courseAssignmentSubmission.$inferSelect,
) {
  return {
    id: row.id,
    courseId: row.courseId,
    lessonId: row.lessonId,
    studentUserId: row.studentUserId,
    studentName: row.studentName,
    text: row.textBody,
    fileId: row.fileId,
    photoLabel: row.photoLabel,
    submittedAt: row.submittedAt,
    score: row.score,
    maxScore: row.maxScore,
    teacherComment: row.teacherComment,
    gradedAt: row.gradedAt,
  };
}
