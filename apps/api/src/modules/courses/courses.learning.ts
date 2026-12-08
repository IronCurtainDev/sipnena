import type {
  PaginationRequest,
  UpsertCourseProgressRequest,
} from "@repo/contracts";
import { and, desc, eq, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { courseLesson } from "../../db/schema/courses";
import { courseProgress } from "../../db/schema/courses-ops";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { findEnrollment } from "./courses.enrollment-db";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";
import {
  appendQuizAttempt,
  mapProgress,
  resolveVideoWatchUpdate,
} from "./courses.learning-maps";
import { formatDurationSummary, recordLearningEvent } from "./courses.tracing";

export {
  gradeSubmission,
  listOwnSubmissions,
  listSubmissionsForCourse,
  submitAssignment,
} from "./courses.learning-submissions";

async function requireLessonInCourse(
  db: ReturnType<typeof createDb>,
  courseId: string,
  lessonId: string,
) {
  const [lesson] = await db
    .select({
      id: courseLesson.id,
      title: courseLesson.title,
      kind: courseLesson.kind,
      durationMin: courseLesson.durationMin,
    })
    .from(courseLesson)
    .where(
      and(eq(courseLesson.id, lessonId), eq(courseLesson.courseId, courseId)),
    )
    .limit(1);
  if (!lesson) {
    throw new AppError("COURSE_LESSON_NOT_FOUND", "Lesson not found", 404);
  }
  return lesson;
}

export async function upsertProgress(
  env: Bindings,
  studentUserId: string,
  input: UpsertCourseProgressRequest,
) {
  const db = createDb(env.DB);
  const { courseId, lessonId } = input;
  if (!(await findEnrollment(db, courseId, studentUserId))) {
    throw new AppError("FORBIDDEN", "You are not enrolled in this course", 403);
  }
  const lesson = await requireLessonInCourse(db, courseId, lessonId);
  const now = nowIso();
  const [existing] = await db
    .select()
    .from(courseProgress)
    .where(
      and(
        eq(courseProgress.studentUserId, studentUserId),
        eq(courseProgress.lessonId, lessonId),
      ),
    )
    .limit(1);

  const wasCompleted = existing?.status === "completed";
  const nextStatus =
    wasCompleted && !input.allowStatusReset ? "completed" : input.status;
  const watchUpdate = resolveVideoWatchUpdate({
    lessonKind: lesson.kind,
    lessonDurationMin: lesson.durationMin,
    existing,
    input,
    wasCompleted,
    nextStatus,
  });
  const completedAt =
    nextStatus === "completed" ? (existing?.completedAt ?? now) : null;
  const firstStartedAt =
    existing?.firstStartedAt ??
    (nextStatus !== "not-started" || input.markOpened ? now : null);
  const prevWatched = existing?.watchedSec ?? 0;
  const nextWatched =
    input.watchedDeltaSec !== undefined
      ? Math.max(
          prevWatched + input.watchedDeltaSec,
          watchUpdate.uniqueSec,
          input.watchedSec ?? 0,
        )
      : input.watchedSec !== undefined
        ? Math.max(prevWatched, watchUpdate.uniqueSec, input.watchedSec)
        : watchUpdate.uniqueSec > 0
          ? Math.max(prevWatched, watchUpdate.uniqueSec)
          : (existing?.watchedSec ?? null);
  const nextLastPos =
    input.lastPositionSec !== undefined
      ? input.lastPositionSec
      : input.watchedSec !== undefined
        ? input.watchedSec
        : (existing?.lastPositionSec ?? null);
  const nextViewCount =
    (existing?.viewCount ?? 0) +
    (input.markOpened || (!existing && nextStatus !== "not-started") ? 1 : 0);
  const nextNotes =
    input.studentNotes !== undefined
      ? input.studentNotes
      : (existing?.studentNotes ?? null);

  let rowId: string;
  if (existing) {
    rowId = existing.id;
    const quizAttempts = input.quizAttempt
      ? appendQuizAttempt(existing.quizAttemptsJson, input.quizAttempt)
      : existing.quizAttemptsJson;
    await db
      .update(courseProgress)
      .set({
        status: nextStatus,
        watchedSec: nextWatched,
        lastPositionSec: nextLastPos,
        videoDurationSec: watchUpdate.videoDurationSec,
        watchedRangesJson: watchUpdate.watchedRangesJson,
        viewCount: nextViewCount,
        firstStartedAt,
        completedAt,
        studentNotes: nextNotes,
        quizAttemptsJson: quizAttempts,
        updatedAt: now,
      })
      .where(eq(courseProgress.id, existing.id));
  } else {
    rowId = crypto.randomUUID();
    await db.insert(courseProgress).values({
      id: rowId,
      studentUserId,
      courseId,
      lessonId,
      status: nextStatus,
      watchedSec: nextWatched,
      lastPositionSec: nextLastPos,
      videoDurationSec: watchUpdate.videoDurationSec,
      watchedRangesJson: watchUpdate.watchedRangesJson,
      viewCount: nextViewCount,
      firstStartedAt,
      completedAt,
      studentNotes: nextNotes,
      quizAttemptsJson: JSON.stringify(
        input.quizAttempt ? [input.quizAttempt] : [],
      ),
      updatedAt: now,
    });
  }

  if (!wasCompleted && nextStatus === "completed" && !input.quizAttempt) {
    await recordLearningEvent(db, {
      studentUserId,
      courseId,
      lessonId,
      eventType: "lesson_completed",
      summary: `Completed "${lesson.title}"`,
      metadata: {
        watchedSec: nextWatched ?? 0,
        watchedPercent: watchUpdate.watchedPercent,
      },
    });
  } else if (input.markOpened) {
    await recordLearningEvent(db, {
      studentUserId,
      courseId,
      lessonId,
      eventType: "lesson_opened",
      summary: `Opened "${lesson.title}"`,
      metadata: { viewCount: nextViewCount },
      dedupeWindowMs: 10 * 60 * 1000,
    });
  } else if (input.studentNotes !== undefined) {
    await recordLearningEvent(db, {
      studentUserId,
      courseId,
      lessonId,
      eventType: "note_saved",
      summary: `Saved study notes on "${lesson.title}"`,
      metadata: { length: (input.studentNotes ?? "").length },
      dedupeWindowMs: 5 * 60 * 1000,
    });
  } else if ((input.watchedDeltaSec ?? 0) >= 20) {
    const pctPart =
      watchUpdate.watchedPercent > 0
        ? ` · ${watchUpdate.watchedPercent}% covered`
        : "";
    await recordLearningEvent(db, {
      studentUserId,
      courseId,
      lessonId,
      eventType: "video_progress",
      summary: `Studied "${lesson.title}" (${formatDurationSummary(nextWatched ?? 0)} watched${pctPart})`,
      metadata: {
        watchedSec: nextWatched ?? 0,
        watchedPercent: watchUpdate.watchedPercent,
        lastPositionSec: nextLastPos ?? 0,
        watchedDeltaSec: input.watchedDeltaSec ?? 0,
      },
      dedupeWindowMs: 60 * 1000,
    });
  }

  const [row] = await db
    .select()
    .from(courseProgress)
    .where(eq(courseProgress.id, rowId))
    .limit(1);
  return mapProgress(row!, lesson.durationMin ? lesson.durationMin * 60 : null);
}

export async function listProgressForCourse(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: PaginationRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseProgress.updatedAt}, ${courseProgress.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await createDb(env.DB)
    .select()
    .from(courseProgress)
    .where(and(eq(courseProgress.courseId, courseId), pageFilter))
    .orderBy(desc(courseProgress.updatedAt), desc(courseProgress.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map((row) => mapProgress(row)),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.updatedAt, last.id)
          : null,
    },
  };
}

export async function listProgressForStudent(
  env: Bindings,
  studentUserId: string,
  input: PaginationRequest & { courseId?: string },
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseProgress.updatedAt}, ${courseProgress.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const filters = [eq(courseProgress.studentUserId, studentUserId), pageFilter];
  if (input.courseId) {
    filters.push(eq(courseProgress.courseId, input.courseId));
  }
  const rows = await createDb(env.DB)
    .select()
    .from(courseProgress)
    .where(and(...filters.filter(Boolean)))
    .orderBy(desc(courseProgress.updatedAt), desc(courseProgress.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map((row) => mapProgress(row)),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.updatedAt, last.id)
          : null,
    },
  };
}
