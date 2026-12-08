import type {
  CreateCourseDoubtRequest,
  PaginationRequest,
  ReplyCourseDoubtRequest,
} from "@repo/contracts";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { course } from "../../db/schema/courses";
import { courseDoubt, courseEnrollment } from "../../db/schema/courses-ops";
import { user } from "../../db/schema/auth.generated";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { findEnrollment } from "./courses.enrollment-db";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";
import { recordLearningEvent } from "./courses.tracing";

export function mapDoubt(row: typeof courseDoubt.$inferSelect) {
  return {
    id: row.id,
    courseId: row.courseId,
    authorUserId: row.authorUserId,
    authorName: row.authorName,
    body: row.body,
    upvotes: row.upvotes,
    replyBody: row.replyBody,
    replyAuthorUserId: row.replyAuthorUserId,
    replyAt: row.replyAt,
    createdAt: row.createdAt,
  };
}

export async function createDoubt(
  env: Bindings,
  authorUserId: string,
  input: CreateCourseDoubtRequest,
) {
  const db = createDb(env.DB);
  const courseId = input.courseId;
  const [courseRow] = await db
    .select({ status: course.status })
    .from(course)
    .where(eq(course.id, courseId))
    .limit(1);
  if (!courseRow || courseRow.status !== "published") {
    throw new AppError("FORBIDDEN", "Course is not available", 403);
  }
  if (!(await findEnrollment(db, courseId, authorUserId))) {
    throw new AppError("FORBIDDEN", "You are not enrolled in this course", 403);
  }
  const [author] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, authorUserId))
    .limit(1);
  const now = nowIso();
  const id = crypto.randomUUID();
  await db.insert(courseDoubt).values({
    id,
    courseId,
    authorUserId,
    authorName: author?.name ?? authorUserId,
    body: input.body.trim(),
    upvotes: 0,
    replyBody: null,
    replyAuthorUserId: null,
    replyAt: null,
    createdAt: now,
  });
  await recordLearningEvent(db, {
    studentUserId: authorUserId,
    courseId,
    eventType: "doubt_asked",
    summary: `Asked a question: "${input.body.trim().slice(0, 120)}"`,
    metadata: { doubtId: id },
  });
  const [row] = await db
    .select()
    .from(courseDoubt)
    .where(eq(courseDoubt.id, id))
    .limit(1);
  return mapDoubt(row!);
}

export async function listDoubts(
  env: Bindings,
  courseId: string,
  input: PaginationRequest,
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseDoubt.createdAt}, ${courseDoubt.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await createDb(env.DB)
    .select()
    .from(courseDoubt)
    .where(and(eq(courseDoubt.courseId, courseId), pageFilter))
    .orderBy(desc(courseDoubt.createdAt), desc(courseDoubt.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapDoubt),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.createdAt, last.id)
          : null,
    },
  };
}

export async function listDoubtsForStudent(
  env: Bindings,
  studentUserId: string,
  input: PaginationRequest & { courseId?: string },
) {
  const db = createDb(env.DB);
  if (input.courseId) {
    if (!(await findEnrollment(db, input.courseId, studentUserId))) {
      throw new AppError(
        "FORBIDDEN",
        "You are not enrolled in this course",
        403,
      );
    }
    return listDoubts(env, input.courseId, input);
  }

  const enrolled = await db
    .select({ courseId: courseEnrollment.courseId })
    .from(courseEnrollment)
    .where(eq(courseEnrollment.studentUserId, studentUserId));
  if (enrolled.length === 0) {
    return { data: [], meta: { nextCursor: null } };
  }

  const courseIds = enrolled.map((row) => row.courseId);
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseDoubt.createdAt}, ${courseDoubt.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await db
    .select()
    .from(courseDoubt)
    .where(and(inArray(courseDoubt.courseId, courseIds), pageFilter))
    .orderBy(desc(courseDoubt.createdAt), desc(courseDoubt.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapDoubt),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.createdAt, last.id)
          : null,
    },
  };
}

export async function replyDoubt(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  doubtId: string,
  input: ReplyCourseDoubtRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [doubt] = await db
    .select()
    .from(courseDoubt)
    .where(eq(courseDoubt.id, doubtId))
    .limit(1);
  if (!doubt || doubt.courseId !== courseId) {
    throw new AppError("COURSE_DOUBT_NOT_FOUND", "Doubt not found", 404);
  }
  const now = nowIso();
  await db
    .update(courseDoubt)
    .set({
      replyBody: input.body.trim(),
      replyAuthorUserId: ownerUserId,
      replyAt: now,
    })
    .where(eq(courseDoubt.id, doubtId));
  await recordLearningEvent(db, {
    studentUserId: doubt.authorUserId,
    courseId,
    eventType: "doubt_replied",
    summary: `Teacher replied to question: "${input.body.trim().slice(0, 120)}"`,
    metadata: { doubtId },
  });
  const [row] = await db
    .select()
    .from(courseDoubt)
    .where(eq(courseDoubt.id, doubtId))
    .limit(1);
  return mapDoubt(row!);
}

export async function upvoteDoubt(env: Bindings, doubtId: string) {
  const db = createDb(env.DB);
  const [doubt] = await db
    .select()
    .from(courseDoubt)
    .where(eq(courseDoubt.id, doubtId))
    .limit(1);
  if (!doubt) {
    throw new AppError("COURSE_DOUBT_NOT_FOUND", "Doubt not found", 404);
  }
  await db
    .update(courseDoubt)
    .set({ upvotes: doubt.upvotes + 1 })
    .where(eq(courseDoubt.id, doubtId));
  const [row] = await db
    .select()
    .from(courseDoubt)
    .where(eq(courseDoubt.id, doubtId))
    .limit(1);
  return mapDoubt(row!);
}
