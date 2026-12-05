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
import { appendQuizAttempt, mapProgress } from "./courses.learning-maps";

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
    .select({ id: courseLesson.id })
    .from(courseLesson)
    .where(
      and(eq(courseLesson.id, lessonId), eq(courseLesson.courseId, courseId)),
    )
    .limit(1);
  if (!lesson) {
    throw new AppError("COURSE_LESSON_NOT_FOUND", "Lesson not found", 404);
  }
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
  await requireLessonInCourse(db, courseId, lessonId);
  const now = nowIso();
  const completedAt = input.status === "completed" ? now : null;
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
  if (existing) {
    const quizAttempts = input.quizAttempt
      ? appendQuizAttempt(existing.quizAttemptsJson, input.quizAttempt)
      : existing.quizAttemptsJson;
    await db
      .update(courseProgress)
      .set({
        status: input.status,
        watchedSec: input.watchedSec ?? existing.watchedSec,
        completedAt:
          input.status === "completed" ? (existing.completedAt ?? now) : null,
        quizAttemptsJson: quizAttempts,
        updatedAt: now,
      })
      .where(eq(courseProgress.id, existing.id));
    const [row] = await db
      .select()
      .from(courseProgress)
      .where(eq(courseProgress.id, existing.id))
      .limit(1);
    return mapProgress(row!);
  }
  const id = crypto.randomUUID();
  await db.insert(courseProgress).values({
    id,
    studentUserId,
    courseId,
    lessonId,
    status: input.status,
    watchedSec: input.watchedSec ?? null,
    completedAt,
    quizAttemptsJson: JSON.stringify(
      input.quizAttempt ? [input.quizAttempt] : [],
    ),
    updatedAt: now,
  });
  const [row] = await db
    .select()
    .from(courseProgress)
    .where(eq(courseProgress.id, id))
    .limit(1);
  return mapProgress(row!);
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
    data: page.map(mapProgress),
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
    data: page.map(mapProgress),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.updatedAt, last.id)
          : null,
    },
  };
}
