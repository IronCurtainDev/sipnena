import type {
  CreateCourseAccessRequestBody,
  DecideCourseAccessRequest,
  PaginationRequest,
} from "@repo/contracts";
import { and, desc, eq, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { course } from "../../db/schema/courses";
import {
  courseAccessRequest,
  courseEnrollment,
} from "../../db/schema/courses-ops";
import { user } from "../../db/schema/auth.generated";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { ensureEnrollment, findEnrollment } from "./courses.enrollment-db";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";

type AccessRow = typeof courseAccessRequest.$inferSelect;

export function mapAccessRequest(row: AccessRow) {
  return {
    id: row.id,
    courseId: row.courseId,
    studentUserId: row.studentUserId,
    studentName: row.studentName,
    status: row.status as "pending" | "approved" | "rejected",
    requestedAt: row.requestedAt,
    decidedAt: row.decidedAt,
  };
}

export async function listAccessRequests(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: PaginationRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseAccessRequest.requestedAt}, ${courseAccessRequest.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await createDb(env.DB)
    .select()
    .from(courseAccessRequest)
    .where(and(eq(courseAccessRequest.courseId, courseId), pageFilter))
    .orderBy(
      desc(courseAccessRequest.requestedAt),
      desc(courseAccessRequest.id),
    )
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapAccessRequest),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.requestedAt, last.id)
          : null,
    },
  };
}

export async function createAccessRequest(
  env: Bindings,
  studentUserId: string,
  input: CreateCourseAccessRequestBody,
) {
  const db = createDb(env.DB);
  const courseId = input.courseId;
  const [courseRow] = await db
    .select()
    .from(course)
    .where(eq(course.id, courseId))
    .limit(1);
  if (!courseRow || courseRow.status !== "published") {
    throw new AppError("FORBIDDEN", "Course is not available", 403);
  }
  if (await findEnrollment(db, courseId, studentUserId)) {
    throw new AppError(
      "FORBIDDEN",
      "You are already enrolled in this course",
      403,
    );
  }
  const [pending] = await db
    .select()
    .from(courseAccessRequest)
    .where(
      and(
        eq(courseAccessRequest.courseId, courseId),
        eq(courseAccessRequest.studentUserId, studentUserId),
      ),
    )
    .orderBy(desc(courseAccessRequest.requestedAt))
    .limit(1);
  if (pending) {
    if (pending.status === "rejected") {
      throw new AppError(
        "FORBIDDEN",
        "Your access request for this course was declined",
        403,
      );
    }
    return mapAccessRequest(pending);
  }
  const [student] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, studentUserId))
    .limit(1);
  if (!student) {
    throw new AppError("NOT_FOUND", "User not found", 404);
  }
  const now = nowIso();
  const id = crypto.randomUUID();
  await db.insert(courseAccessRequest).values({
    id,
    courseId,
    studentUserId,
    studentName: student.name,
    status: "pending",
    requestedAt: now,
    decidedAt: null,
  });
  const [row] = await db
    .select()
    .from(courseAccessRequest)
    .where(eq(courseAccessRequest.id, id))
    .limit(1);
  return mapAccessRequest(row!);
}

export async function decideAccessRequest(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  requestId: string,
  input: DecideCourseAccessRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [req] = await db
    .select()
    .from(courseAccessRequest)
    .where(eq(courseAccessRequest.id, requestId))
    .limit(1);
  if (!req || req.courseId !== courseId) {
    throw new AppError(
      "COURSE_ACCESS_REQUEST_NOT_FOUND",
      "Access request not found",
      404,
    );
  }
  if (req.status !== "pending") {
    throw new AppError(
      "COURSE_ACCESS_REQUEST_RESOLVED",
      "Access request was already decided",
      409,
    );
  }
  const now = nowIso();
  const status = input.decision === "approved" ? "approved" : "rejected";
  await db
    .update(courseAccessRequest)
    .set({ status, decidedAt: now })
    .where(eq(courseAccessRequest.id, requestId));
  if (input.decision === "approved") {
    await ensureEnrollment(db, {
      courseId,
      studentUserId: req.studentUserId,
      source: "teacher-grant",
    });
  } else {
    await db
      .delete(courseEnrollment)
      .where(
        and(
          eq(courseEnrollment.courseId, courseId),
          eq(courseEnrollment.studentUserId, req.studentUserId),
        ),
      );
  }
  const [row] = await db
    .select()
    .from(courseAccessRequest)
    .where(eq(courseAccessRequest.id, requestId))
    .limit(1);
  return mapAccessRequest(row!);
}
