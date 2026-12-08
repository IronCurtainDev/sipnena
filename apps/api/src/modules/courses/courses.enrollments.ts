import type {
  GrantCourseEnrollmentRequest,
  PaginationRequest,
} from "@repo/contracts";
import { and, desc, eq, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { studentProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { course } from "../../db/schema/courses";
import {
  courseAccessRequest,
  courseEnrollment,
} from "../../db/schema/courses-ops";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { normalizeEmail } from "../admin/admin.guards";
import { ensureEnrollment, mapEnrollment } from "./courses.enrollment-db";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";

export {
  createAccessRequest,
  decideAccessRequest,
  listAccessRequests,
} from "./courses.access-requests";
export { ensureEnrollment, findEnrollment } from "./courses.enrollment-db";

export async function listEnrollmentsForCourse(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: PaginationRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseEnrollment.enrolledAt}, ${courseEnrollment.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await createDb(env.DB)
    .select()
    .from(courseEnrollment)
    .where(and(eq(courseEnrollment.courseId, courseId), pageFilter))
    .orderBy(desc(courseEnrollment.enrolledAt), desc(courseEnrollment.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapEnrollment),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.enrolledAt, last.id)
          : null,
    },
  };
}

export async function listEnrollmentsForStudent(
  env: Bindings,
  studentUserId: string,
  input: PaginationRequest,
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseEnrollment.enrolledAt}, ${courseEnrollment.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await createDb(env.DB)
    .select({
      enrollment: courseEnrollment,
      courseId: course.id,
      title: course.title,
      subject: course.subject,
      grade: course.grade,
      medium: course.medium,
      status: course.status,
      isFree: course.isFree,
      teacherName: course.teacherName,
      coverImageUrl: course.coverImageUrl,
      hoursLabel: course.hoursLabel,
    })
    .from(courseEnrollment)
    .innerJoin(course, eq(courseEnrollment.courseId, course.id))
    .where(and(eq(courseEnrollment.studentUserId, studentUserId), pageFilter))
    .orderBy(desc(courseEnrollment.enrolledAt), desc(courseEnrollment.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map((row) => ({
      ...mapEnrollment(row.enrollment),
      course: {
        id: row.courseId,
        title: row.title,
        subject: row.subject,
        grade: row.grade as 6 | 7 | 8 | 9 | 10 | 11,
        medium: row.medium as "si" | "ta" | "en",
        status: row.status as "draft" | "scheduled" | "published",
        isFree: Boolean(row.isFree),
        teacherName: row.teacherName,
        coverImageUrl: row.coverImageUrl,
        hoursLabel: row.hoursLabel,
      },
    })),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.enrollment.enrolledAt, last.enrollment.id)
          : null,
    },
  };
}

async function resolveActiveStudentUserId(
  env: Bindings,
  input: GrantCourseEnrollmentRequest,
): Promise<string> {
  const db = createDb(env.DB);
  if (input.email) {
    const email = normalizeEmail(input.email);
    const [row] = await db
      .select({
        userId: studentProfile.userId,
        status: studentProfile.status,
      })
      .from(studentProfile)
      .innerJoin(user, eq(studentProfile.userId, user.id))
      .where(sql`lower(${user.email}) = ${email}`)
      .limit(1);
    if (!row) {
      throw new AppError("STUDENT_NOT_FOUND", "Student not found", 404);
    }
    if (row.status === "disabled") {
      throw new AppError("FORBIDDEN", "Student account is disabled", 403);
    }
    return row.userId;
  }

  const studentUserId = input.studentUserId!;
  const [row] = await db
    .select({
      userId: studentProfile.userId,
      status: studentProfile.status,
    })
    .from(studentProfile)
    .where(eq(studentProfile.userId, studentUserId))
    .limit(1);
  if (!row) {
    throw new AppError("STUDENT_NOT_FOUND", "Student not found", 404);
  }
  if (row.status === "disabled") {
    throw new AppError("FORBIDDEN", "Student account is disabled", 403);
  }
  return row.userId;
}

export async function grantEnrollment(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: GrantCourseEnrollmentRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const studentUserId = await resolveActiveStudentUserId(env, input);
  const db = createDb(env.DB);
  const enrollment = await ensureEnrollment(db, {
    courseId,
    studentUserId,
    source: "teacher-grant",
  });
  const now = nowIso();
  await db
    .update(courseAccessRequest)
    .set({ status: "approved", decidedAt: now })
    .where(
      and(
        eq(courseAccessRequest.courseId, courseId),
        eq(courseAccessRequest.studentUserId, studentUserId),
        eq(courseAccessRequest.status, "pending"),
      ),
    );
  return enrollment;
}

export async function revokeEnrollment(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  enrollmentId: string,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [row] = await db
    .select()
    .from(courseEnrollment)
    .where(eq(courseEnrollment.id, enrollmentId))
    .limit(1);
  if (!row || row.courseId !== courseId) {
    throw new AppError(
      "COURSE_ENROLLMENT_NOT_FOUND",
      "Enrollment not found",
      404,
    );
  }
  await db
    .delete(courseEnrollment)
    .where(eq(courseEnrollment.id, enrollmentId));
}

export async function selfEnroll(
  env: Bindings,
  studentUserId: string,
  courseId: string,
) {
  const db = createDb(env.DB);
  const [courseRow] = await db
    .select()
    .from(course)
    .where(eq(course.id, courseId))
    .limit(1);
  if (!courseRow) {
    throw new AppError("COURSE_NOT_FOUND", "Course not found", 404);
  }
  if (
    courseRow.status !== "published" ||
    courseRow.visibility !== "public" ||
    !courseRow.isFree
  ) {
    throw new AppError(
      "FORBIDDEN",
      "This course is not available for free self-enrollment",
      403,
    );
  }
  return ensureEnrollment(db, {
    courseId,
    studentUserId,
    source: "free",
  });
}
