import type { PaginationRequest } from "@repo/contracts";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import {
  courseAnnouncement,
  courseEnrollment,
} from "../../db/schema/courses-ops";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { findEnrollment } from "./courses.enrollment-db";

function mapAnnouncement(row: typeof courseAnnouncement.$inferSelect) {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    classId: row.classId,
    courseId: row.courseId,
    message: row.message,
    createdAt: row.createdAt,
  };
}

export async function listAnnouncementsForStudent(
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
  }

  const enrolled = input.courseId
    ? [{ courseId: input.courseId }]
    : await db
        .select({ courseId: courseEnrollment.courseId })
        .from(courseEnrollment)
        .where(eq(courseEnrollment.studentUserId, studentUserId));
  if (enrolled.length === 0) {
    return { data: [], meta: { nextCursor: null } };
  }

  const courseIds = enrolled.map((row) => row.courseId);
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseAnnouncement.createdAt}, ${courseAnnouncement.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await db
    .select()
    .from(courseAnnouncement)
    .where(and(inArray(courseAnnouncement.courseId, courseIds), pageFilter))
    .orderBy(desc(courseAnnouncement.createdAt), desc(courseAnnouncement.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapAnnouncement),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.createdAt, last.id)
          : null,
    },
  };
}
