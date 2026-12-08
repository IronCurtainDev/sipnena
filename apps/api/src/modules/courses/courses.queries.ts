import type { PaginationRequest } from "@repo/contracts";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { course, courseLesson, courseUnit } from "../../db/schema/courses";
import {
  courseAccessRequest,
  courseEnrollment,
} from "../../db/schema/courses-ops";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import { loadDerivedCoverByCourseId } from "./courses.cover-preview";
import { findEnrollment } from "./courses.enrollment-db";
import { mapCourse, mapCourseDetail } from "./courses.mappers";

export async function listOwnCourses(
  d1: D1Database,
  ownerUserId: string,
  input: PaginationRequest & { search?: string; status?: string },
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${course.updatedAt}, ${course.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const filters = [eq(course.ownerUserId, ownerUserId), pageFilter];
  if (input.status && input.status !== "all") {
    filters.push(eq(course.status, input.status));
  }
  if (input.search?.trim()) {
    const q = `%${input.search.trim().toLowerCase()}%`;
    filters.push(
      sql`(lower(${course.title}) like ${q} or lower(${course.subject}) like ${q})`,
    );
  }
  const rows = await createDb(d1)
    .select()
    .from(course)
    .where(and(...filters.filter(Boolean)))
    .orderBy(desc(course.updatedAt), desc(course.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map((row) => mapCourse(row)),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.updatedAt, last.id)
          : null,
    },
  };
}

export async function listCatalogCourses(
  d1: D1Database,
  viewerUserId: string,
  input: PaginationRequest & {
    search?: string;
    grade?: number;
    medium?: string;
    subject?: string;
  },
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${course.updatedAt}, ${course.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  // Enrollment-only: never list courses the student was not assigned.
  const filters = [
    eq(course.status, "published"),
    eq(courseEnrollment.studentUserId, viewerUserId),
    pageFilter,
  ];
  if (input.grade !== undefined) filters.push(eq(course.grade, input.grade));
  if (input.medium) filters.push(eq(course.medium, input.medium));
  if (input.subject) filters.push(eq(course.subject, input.subject));
  if (input.search?.trim()) {
    const q = `%${input.search.trim().toLowerCase()}%`;
    filters.push(
      sql`(lower(${course.title}) like ${q} or lower(${course.subject}) like ${q})`,
    );
  }
  const db = createDb(d1);
  const rows = await db
    .select({ course })
    .from(course)
    .innerJoin(courseEnrollment, eq(courseEnrollment.courseId, course.id))
    .where(and(...filters.filter(Boolean)))
    .orderBy(desc(course.updatedAt), desc(course.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit).map((row) => row.course);
  const last = page.at(-1);
  const courseIds = page.map((row) => row.id);
  const requestStatus = new Map<string, "pending" | "approved" | "rejected">();
  const needsCover = page
    .filter((row) => !row.coverImageUrl?.trim())
    .map((row) => row.id);
  const derivedCovers = await loadDerivedCoverByCourseId(db, needsCover);
  if (courseIds.length > 0) {
    const requests = await db
      .select({
        courseId: courseAccessRequest.courseId,
        status: courseAccessRequest.status,
      })
      .from(courseAccessRequest)
      .where(
        and(
          eq(courseAccessRequest.studentUserId, viewerUserId),
          inArray(courseAccessRequest.courseId, courseIds),
        ),
      );
    for (const row of requests) {
      requestStatus.set(
        row.courseId,
        row.status as "pending" | "approved" | "rejected",
      );
    }
  }
  return {
    data: page.map((row) => ({
      ...mapCourse(row, {
        derivedCoverImageUrl: derivedCovers.get(row.id) ?? null,
      }),
      enrolled: true,
      accessRequestStatus: requestStatus.get(row.id) ?? null,
    })),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.updatedAt, last.id)
          : null,
    },
  };
}

export async function getCourseDetail(
  d1: D1Database,
  courseId: string,
  viewerUserId: string,
) {
  const db = createDb(d1);
  const [row] = await db
    .select()
    .from(course)
    .where(eq(course.id, courseId))
    .limit(1);
  if (!row) throw new AppError("COURSE_NOT_FOUND", "Course not found", 404);
  const isOwner = row.ownerUserId === viewerUserId;
  if (!isOwner) {
    if (row.status !== "published") {
      throw new AppError("FORBIDDEN", "Course is not published", 403);
    }
    if (row.visibility !== "public") {
      const enrolled = await findEnrollment(db, courseId, viewerUserId);
      if (!enrolled) {
        throw new AppError("FORBIDDEN", "Course is not available", 403);
      }
    }
  }
  const units = await db
    .select()
    .from(courseUnit)
    .where(eq(courseUnit.courseId, courseId))
    .orderBy(asc(courseUnit.sortOrder), asc(courseUnit.id));
  const lessons = await db
    .select()
    .from(courseLesson)
    .where(eq(courseLesson.courseId, courseId))
    .orderBy(asc(courseLesson.sortOrder), asc(courseLesson.id));
  return mapCourseDetail(row, units, lessons);
}
