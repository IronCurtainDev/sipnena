import type {
  TeacherCourseStudentDetail,
  TrackedDoubtItem,
} from "@repo/contracts";
import { and, desc, eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import { studentProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import {
  course,
  courseLesson,
  courseQuiz,
  courseUnit,
} from "../../db/schema/courses";
import {
  courseAssignmentSubmission,
  courseDoubt,
  courseEnrollment,
  courseProgress,
} from "../../db/schema/courses-ops";
import { courseLearningEvent } from "../../db/schema/courses-tracing";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { requireActiveTeacher, requireOwnedCourse } from "./courses.guards";
import { buildTeacherStudentRow } from "./courses.teacher-tracking";
import { mapActivityEvent } from "./courses.tracing";
import { buildTrackedCourseBreakdown } from "./courses.tracking-builder";

export async function getTeacherCourseStudentDetail(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  studentUserId: string,
): Promise<TeacherCourseStudentDetail> {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);

  const [courseRow] = await db
    .select({ id: course.id, title: course.title })
    .from(course)
    .where(eq(course.id, courseId))
    .limit(1);
  if (!courseRow) {
    throw new AppError("COURSE_NOT_FOUND", "Course not found", 404);
  }

  const [enrollment] = await db
    .select({
      id: courseEnrollment.id,
      studentUserId: courseEnrollment.studentUserId,
      source: courseEnrollment.source,
      enrolledAt: courseEnrollment.enrolledAt,
      name: user.name,
      email: user.email,
      grade: studentProfile.grade,
      medium: studentProfile.medium,
      avatarInitials: studentProfile.avatarInitials,
    })
    .from(courseEnrollment)
    .innerJoin(user, eq(courseEnrollment.studentUserId, user.id))
    .leftJoin(
      studentProfile,
      eq(courseEnrollment.studentUserId, studentProfile.userId),
    )
    .where(
      and(
        eq(courseEnrollment.courseId, courseId),
        eq(courseEnrollment.studentUserId, studentUserId),
      ),
    )
    .limit(1);
  if (!enrollment) {
    throw new AppError(
      "COURSE_ENROLLMENT_NOT_FOUND",
      "Student is not enrolled in this course",
      404,
    );
  }

  const [
    units,
    lessons,
    quizzes,
    progressRows,
    submissionRows,
    doubtRows,
    events,
  ] = await Promise.all([
    db.select().from(courseUnit).where(eq(courseUnit.courseId, courseId)),
    db.select().from(courseLesson).where(eq(courseLesson.courseId, courseId)),
    db.select().from(courseQuiz).where(eq(courseQuiz.courseId, courseId)),
    db
      .select()
      .from(courseProgress)
      .where(
        and(
          eq(courseProgress.courseId, courseId),
          eq(courseProgress.studentUserId, studentUserId),
        ),
      ),
    db
      .select()
      .from(courseAssignmentSubmission)
      .where(
        and(
          eq(courseAssignmentSubmission.courseId, courseId),
          eq(courseAssignmentSubmission.studentUserId, studentUserId),
        ),
      ),
    db
      .select()
      .from(courseDoubt)
      .where(
        and(
          eq(courseDoubt.courseId, courseId),
          eq(courseDoubt.authorUserId, studentUserId),
        ),
      )
      .orderBy(desc(courseDoubt.createdAt))
      .limit(50),
    db
      .select()
      .from(courseLearningEvent)
      .where(
        and(
          eq(courseLearningEvent.courseId, courseId),
          eq(courseLearningEvent.studentUserId, studentUserId),
        ),
      )
      .orderBy(
        desc(courseLearningEvent.createdAt),
        desc(courseLearningEvent.id),
      )
      .limit(60),
  ]);

  const breakdown = buildTrackedCourseBreakdown({
    courseId,
    courseTitle: courseRow.title,
    units,
    lessons,
    quizzesById: new Map(quizzes.map((q) => [q.id, q])),
    progressByLesson: new Map(progressRows.map((p) => [p.lessonId, p])),
    submissionByLesson: new Map(submissionRows.map((s) => [s.lessonId, s])),
    nowMs: Date.now(),
  });
  breakdown.quizAttempts.sort((a, b) =>
    b.attemptedAt.localeCompare(a.attemptedAt),
  );
  const courseTitleById = new Map([[courseId, courseRow.title]]);
  const lessonTitleById = new Map(lessons.map((l) => [l.id, l.title]));
  const doubts: TrackedDoubtItem[] = doubtRows.map((d) => ({
    id: d.id,
    courseId: d.courseId,
    courseTitle: courseRow.title,
    body: d.body,
    upvotes: d.upvotes,
    replyBody: d.replyBody,
    replyAt: d.replyAt,
    createdAt: d.createdAt,
  }));
  const activity = events.map((ev) =>
    mapActivityEvent(ev, courseTitleById, lessonTitleById),
  );

  return {
    courseId,
    courseTitle: courseRow.title,
    student: buildTeacherStudentRow({
      enrollment,
      totalLessons: lessons.length,
      breakdown,
      doubtsCount: doubts.length,
    }),
    lessons: breakdown.trackedLessons,
    quizAttempts: breakdown.quizAttempts,
    assignments: breakdown.assignments,
    doubts,
    activity,
  };
}
