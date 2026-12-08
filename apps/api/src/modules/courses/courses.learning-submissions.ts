import type {
  GradeCourseSubmissionRequest,
  PaginationRequest,
  SubmitCourseAssignmentRequest,
} from "@repo/contracts";
import { and, desc, eq, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { courseLesson } from "../../db/schema/courses";
import { courseAssignmentSubmission } from "../../db/schema/courses-ops";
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
import { mapSubmission } from "./courses.learning-maps";
import { recordLearningEvent } from "./courses.tracing";

async function requireLessonInCourse(
  db: ReturnType<typeof createDb>,
  courseId: string,
  lessonId: string,
) {
  const [lesson] = await db
    .select({ id: courseLesson.id, title: courseLesson.title })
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

export async function submitAssignment(
  env: Bindings,
  studentUserId: string,
  input: SubmitCourseAssignmentRequest,
) {
  const db = createDb(env.DB);
  const { courseId, lessonId } = input;
  if (!(await findEnrollment(db, courseId, studentUserId))) {
    throw new AppError("FORBIDDEN", "You are not enrolled in this course", 403);
  }
  const lesson = await requireLessonInCourse(db, courseId, lessonId);
  const [student] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, studentUserId))
    .limit(1);
  const now = nowIso();
  const [existing] = await db
    .select()
    .from(courseAssignmentSubmission)
    .where(
      and(
        eq(courseAssignmentSubmission.lessonId, lessonId),
        eq(courseAssignmentSubmission.studentUserId, studentUserId),
      ),
    )
    .limit(1);
  const submissionId = existing?.id ?? crypto.randomUUID();
  if (existing) {
    await db
      .update(courseAssignmentSubmission)
      .set({
        textBody: input.text,
        fileId: input.fileId ?? null,
        photoLabel: input.photoLabel ?? null,
        submittedAt: now,
        maxScore: input.maxScore,
        score: null,
        teacherComment: null,
        gradedAt: null,
      })
      .where(eq(courseAssignmentSubmission.id, existing.id));
  } else {
    await db.insert(courseAssignmentSubmission).values({
      id: submissionId,
      courseId,
      lessonId,
      studentUserId,
      studentName: student?.name ?? studentUserId,
      textBody: input.text,
      fileId: input.fileId ?? null,
      photoLabel: input.photoLabel ?? null,
      submittedAt: now,
      score: null,
      maxScore: input.maxScore,
      teacherComment: null,
      gradedAt: null,
    });
  }
  await recordLearningEvent(db, {
    studentUserId,
    courseId,
    lessonId,
    eventType: "assignment_submitted",
    summary: existing
      ? `Updated assignment "${lesson.title}"`
      : `Submitted assignment "${lesson.title}"`,
    metadata: {
      submissionId,
      maxScore: input.maxScore,
      hasPhoto: Boolean(input.fileId),
    },
  });
  const [row] = await db
    .select()
    .from(courseAssignmentSubmission)
    .where(eq(courseAssignmentSubmission.id, submissionId))
    .limit(1);
  return mapSubmission(row!);
}

export async function listOwnSubmissions(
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
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseAssignmentSubmission.submittedAt}, ${courseAssignmentSubmission.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const filters = [
    eq(courseAssignmentSubmission.studentUserId, studentUserId),
    pageFilter,
  ];
  if (input.courseId) {
    filters.push(eq(courseAssignmentSubmission.courseId, input.courseId));
  }
  const rows = await db
    .select()
    .from(courseAssignmentSubmission)
    .where(and(...filters.filter(Boolean)))
    .orderBy(
      desc(courseAssignmentSubmission.submittedAt),
      desc(courseAssignmentSubmission.id),
    )
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapSubmission),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.submittedAt, last.id)
          : null,
    },
  };
}

export async function listSubmissionsForCourse(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: PaginationRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseAssignmentSubmission.submittedAt}, ${courseAssignmentSubmission.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await createDb(env.DB)
    .select()
    .from(courseAssignmentSubmission)
    .where(and(eq(courseAssignmentSubmission.courseId, courseId), pageFilter))
    .orderBy(
      desc(courseAssignmentSubmission.submittedAt),
      desc(courseAssignmentSubmission.id),
    )
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapSubmission),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.submittedAt, last.id)
          : null,
    },
  };
}

export async function gradeSubmission(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  submissionId: string,
  input: GradeCourseSubmissionRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [row] = await db
    .select()
    .from(courseAssignmentSubmission)
    .where(eq(courseAssignmentSubmission.id, submissionId))
    .limit(1);
  if (!row || row.courseId !== courseId) {
    throw new AppError(
      "COURSE_SUBMISSION_NOT_FOUND",
      "Submission not found",
      404,
    );
  }
  if (input.score > row.maxScore) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Score cannot exceed the maximum for this assignment",
      400,
    );
  }
  const now = nowIso();
  await db
    .update(courseAssignmentSubmission)
    .set({
      score: input.score,
      teacherComment: input.teacherComment?.trim() || null,
      gradedAt: now,
    })
    .where(eq(courseAssignmentSubmission.id, submissionId));
  const [lesson] = await db
    .select({ title: courseLesson.title })
    .from(courseLesson)
    .where(eq(courseLesson.id, row.lessonId))
    .limit(1);
  await recordLearningEvent(db, {
    studentUserId: row.studentUserId,
    courseId,
    lessonId: row.lessonId,
    eventType: "assignment_graded",
    summary: `Graded "${lesson?.title ?? "Assignment"}": ${input.score}/${row.maxScore}`,
    metadata: {
      submissionId,
      score: input.score,
      maxScore: row.maxScore,
    },
  });
  const [updated] = await db
    .select()
    .from(courseAssignmentSubmission)
    .where(eq(courseAssignmentSubmission.id, submissionId))
    .limit(1);
  return mapSubmission(updated!);
}
