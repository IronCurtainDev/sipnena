import type { ParentChildCourse, ParentMe } from "@repo/contracts";
import { and, eq, inArray } from "drizzle-orm";
import { createDb } from "../../db/client";
import { parentStudentLink, studentProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { course, courseLesson } from "../../db/schema/courses";
import {
  courseAssignmentSubmission,
  courseEnrollment,
  courseProgress,
} from "../../db/schema/courses-ops";
import { AppError } from "../../lib/errors";
import type { AppEnv } from "../../types/context";
import { parseQuizAttemptsJson } from "../courses/courses.tracing";
import { computeAssignmentTracking } from "../courses/courses.tracking-builder";

export async function getParentMe(
  env: AppEnv["Bindings"],
  guardianUserId: string,
): Promise<ParentMe> {
  const db = createDb(env.DB);
  const [guardian] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
    })
    .from(user)
    .where(eq(user.id, guardianUserId))
    .limit(1);
  if (!guardian) throw new AppError("NOT_FOUND", "Account not found", 404);

  const links = await db
    .select({
      studentUserId: parentStudentLink.studentUserId,
      relationship: parentStudentLink.relationship,
      linkedAt: parentStudentLink.createdAt,
      name: user.name,
      email: user.email,
      grade: studentProfile.grade,
      medium: studentProfile.medium,
    })
    .from(parentStudentLink)
    .innerJoin(user, eq(parentStudentLink.studentUserId, user.id))
    .leftJoin(
      studentProfile,
      eq(parentStudentLink.studentUserId, studentProfile.userId),
    )
    .where(eq(parentStudentLink.guardianUserId, guardianUserId));

  return {
    id: guardian.id,
    name: guardian.name,
    email: guardian.email,
    children: links.map((row) => ({
      studentUserId: row.studentUserId,
      name: row.name,
      email: row.email,
      grade: (row.grade as ParentMe["children"][number]["grade"]) ?? null,
      medium: (row.medium as ParentMe["children"][number]["medium"]) ?? null,
      relationship: row.relationship,
      linkedAt: row.linkedAt,
    })),
  };
}

async function assertLinkedChild(
  env: AppEnv["Bindings"],
  guardianUserId: string,
  studentUserId: string,
) {
  const [link] = await createDb(env.DB)
    .select({ id: parentStudentLink.id })
    .from(parentStudentLink)
    .where(
      and(
        eq(parentStudentLink.guardianUserId, guardianUserId),
        eq(parentStudentLink.studentUserId, studentUserId),
      ),
    )
    .limit(1);
  if (!link) {
    throw new AppError("FORBIDDEN", "That child is not linked to you", 403);
  }
}

export async function listChildCourses(
  env: AppEnv["Bindings"],
  guardianUserId: string,
  studentUserId: string,
): Promise<ParentChildCourse[]> {
  await assertLinkedChild(env, guardianUserId, studentUserId);
  const db = createDb(env.DB);
  const enrollments = await db
    .select({
      courseId: courseEnrollment.courseId,
      enrolledAt: courseEnrollment.enrolledAt,
      title: course.title,
      subject: course.subject,
      grade: course.grade,
      medium: course.medium,
      status: course.status,
    })
    .from(courseEnrollment)
    .innerJoin(course, eq(courseEnrollment.courseId, course.id))
    .where(eq(courseEnrollment.studentUserId, studentUserId));

  if (enrollments.length === 0) return [];

  const courseIds = enrollments.map((row) => row.courseId);
  const [progressRows, publishedLessons, submissions] = await Promise.all([
    db
      .select()
      .from(courseProgress)
      .where(
        and(
          eq(courseProgress.studentUserId, studentUserId),
          inArray(courseProgress.courseId, courseIds),
        ),
      ),
    db
      .select({
        id: courseLesson.id,
        courseId: courseLesson.courseId,
        kind: courseLesson.kind,
        dueAt: courseLesson.dueAt,
      })
      .from(courseLesson)
      .where(
        and(
          inArray(courseLesson.courseId, courseIds),
          eq(courseLesson.status, "published"),
        ),
      ),
    db
      .select()
      .from(courseAssignmentSubmission)
      .where(
        and(
          eq(courseAssignmentSubmission.studentUserId, studentUserId),
          inArray(courseAssignmentSubmission.courseId, courseIds),
        ),
      ),
  ]);

  const progressByLesson = new Map(progressRows.map((r) => [r.lessonId, r]));
  const subByLesson = new Map(submissions.map((s) => [s.lessonId, s]));
  const nowMs = Date.now();

  return enrollments.map((row) => {
    const courseLessons = publishedLessons.filter(
      (l) => l.courseId === row.courseId,
    );
    const courseProg = progressRows.filter((p) => p.courseId === row.courseId);
    let completedLessons = 0;
    let inProgressLessons = 0;
    let totalWatchedSec = 0;
    let quizAttemptsCount = 0;
    let lastActivityAt: string | null = null;
    for (const p of courseProg) {
      if (p.status === "completed") completedLessons += 1;
      else if (p.status === "in-progress") inProgressLessons += 1;
      totalWatchedSec += p.watchedSec ?? 0;
      quizAttemptsCount += parseQuizAttemptsJson(p.quizAttemptsJson).length;
      if (!lastActivityAt || p.updatedAt > lastActivityAt) {
        lastActivityAt = p.updatedAt;
      }
    }
    let overdueCount = 0;
    for (const lesson of courseLessons) {
      if (lesson.kind === "assignment") {
        const track = computeAssignmentTracking({
          dueAt: lesson.dueAt,
          submission: subByLesson.get(lesson.id),
          nowMs,
        });
        if (track.isOverdue) overdueCount += 1;
      } else if (
        lesson.dueAt &&
        progressByLesson.get(lesson.id)?.status !== "completed"
      ) {
        const dueMs = Date.parse(lesson.dueAt);
        if (Number.isFinite(dueMs) && dueMs < nowMs) overdueCount += 1;
      }
    }
    return {
      courseId: row.courseId,
      title: row.title,
      subject: row.subject,
      grade: row.grade as ParentChildCourse["grade"],
      medium: row.medium as ParentChildCourse["medium"],
      status: row.status,
      enrolledAt: row.enrolledAt,
      completedLessons,
      inProgressLessons,
      totalPublishedLessons: courseLessons.length,
      totalWatchedSec,
      quizAttemptsCount,
      overdueCount,
      lastActivityAt,
    };
  });
}
