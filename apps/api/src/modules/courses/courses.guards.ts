import { eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import { teacherProfile } from "../../db/schema/admin-ops";
import { course } from "../../db/schema/courses";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";

export async function requireActiveTeacher(env: Bindings, userId: string) {
  const [row] = await createDb(env.DB)
    .select({
      userId: teacherProfile.userId,
      status: teacherProfile.status,
    })
    .from(teacherProfile)
    .where(eq(teacherProfile.userId, userId))
    .limit(1);
  if (!row) {
    throw new AppError(
      "TEACHER_PROFILE_NOT_FOUND",
      "Teacher profile not found",
      404,
    );
  }
  if (row.status === "disabled") {
    throw new AppError(
      "TEACHER_DISABLED",
      "This teacher account is disabled",
      403,
    );
  }
  return row;
}

export async function requireOwnedCourse(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
) {
  const [row] = await createDb(env.DB)
    .select()
    .from(course)
    .where(eq(course.id, courseId))
    .limit(1);
  if (!row) {
    throw new AppError("COURSE_NOT_FOUND", "Course not found", 404);
  }
  if (row.ownerUserId !== ownerUserId) {
    throw new AppError("FORBIDDEN", "You do not own this course", 403);
  }
  return row;
}

export function nowIso() {
  return new Date().toISOString();
}
