import type {
  ParentChildReport,
  TrackedAssignmentItem,
  TrackedCourseReport,
  TrackedDoubtItem,
  TrackedQuizAttempt,
} from "@repo/contracts";
import { and, desc, eq, inArray } from "drizzle-orm";
import { createDb } from "../../db/client";
import { parentStudentLink, studentProfile } from "../../db/schema/admin-ops";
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
import type { AppEnv } from "../../types/context";
import { avgOrNull } from "../courses/courses.teacher-tracking";
import { mapActivityEvent } from "../courses/courses.tracing";
import { buildTrackedCourseBreakdown } from "../courses/courses.tracking-builder";
import {
  buildParentReportSummary,
  emptyParentReport,
} from "./parent.report-summary";

export async function getParentChildReport(
  env: AppEnv["Bindings"],
  guardianUserId: string,
  studentUserId: string,
  courseIdFilter?: string,
): Promise<ParentChildReport> {
  const db = createDb(env.DB);
  const [link] = await db
    .select({
      relationship: parentStudentLink.relationship,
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

  const enrollmentFilters = [eq(courseEnrollment.studentUserId, studentUserId)];
  if (courseIdFilter) {
    enrollmentFilters.push(eq(courseEnrollment.courseId, courseIdFilter));
  }
  const enrollments = await db
    .select({
      courseId: courseEnrollment.courseId,
      enrolledAt: courseEnrollment.enrolledAt,
      title: course.title,
      subject: course.subject,
      grade: course.grade,
      medium: course.medium,
      teacherName: course.teacherName,
    })
    .from(courseEnrollment)
    .innerJoin(course, eq(courseEnrollment.courseId, course.id))
    .where(and(...enrollmentFilters));

  const studentInfo = {
    studentUserId,
    name: link.name,
    email: link.email,
    grade: (link.grade as ParentChildReport["student"]["grade"]) ?? null,
    medium: (link.medium as ParentChildReport["student"]["medium"]) ?? null,
    relationship: link.relationship,
  };

  if (enrollments.length === 0) return emptyParentReport(studentInfo);

  const courseIds = enrollments.map((row) => row.courseId);
  const [
    units,
    lessons,
    quizzes,
    progressRows,
    submissionRows,
    doubtRows,
    events,
  ] = await Promise.all([
    db
      .select()
      .from(courseUnit)
      .where(
        and(
          inArray(courseUnit.courseId, courseIds),
          eq(courseUnit.status, "published"),
        ),
      ),
    db
      .select()
      .from(courseLesson)
      .where(
        and(
          inArray(courseLesson.courseId, courseIds),
          eq(courseLesson.status, "published"),
        ),
      ),
    db.select().from(courseQuiz).where(inArray(courseQuiz.courseId, courseIds)),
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
      .select()
      .from(courseAssignmentSubmission)
      .where(
        and(
          eq(courseAssignmentSubmission.studentUserId, studentUserId),
          inArray(courseAssignmentSubmission.courseId, courseIds),
        ),
      ),
    db
      .select()
      .from(courseDoubt)
      .where(
        and(
          eq(courseDoubt.authorUserId, studentUserId),
          inArray(courseDoubt.courseId, courseIds),
        ),
      )
      .orderBy(desc(courseDoubt.createdAt))
      .limit(50),
    db
      .select()
      .from(courseLearningEvent)
      .where(
        and(
          eq(courseLearningEvent.studentUserId, studentUserId),
          inArray(courseLearningEvent.courseId, courseIds),
        ),
      )
      .orderBy(
        desc(courseLearningEvent.createdAt),
        desc(courseLearningEvent.id),
      )
      .limit(50),
  ]);

  const quizzesById = new Map(quizzes.map((q) => [q.id, q]));
  const progressByLesson = new Map(progressRows.map((p) => [p.lessonId, p]));
  const submissionByLesson = new Map(
    submissionRows.map((s) => [s.lessonId, s]),
  );
  const courseTitleById = new Map(
    enrollments.map((c) => [c.courseId, c.title]),
  );
  const lessonTitleById = new Map(lessons.map((l) => [l.id, l.title]));
  const nowMs = Date.now();

  const courses: TrackedCourseReport[] = [];
  const allQuizAttempts: TrackedQuizAttempt[] = [];
  const allAssignments: TrackedAssignmentItem[] = [];
  let totalPublishedLessons = 0;
  let completedLessons = 0;
  let inProgressLessons = 0;
  let totalWatchedSec = 0;
  let overdueCount = 0;
  let dueSoonCount = 0;
  let lastActivityAt: string | null = null;
  const bump = (iso: string | null | undefined) => {
    if (iso && (!lastActivityAt || iso > lastActivityAt)) lastActivityAt = iso;
  };

  for (const enr of enrollments) {
    const courseUnits = units.filter((u) => u.courseId === enr.courseId);
    const courseLessons = lessons.filter((l) => l.courseId === enr.courseId);
    const breakdown = buildTrackedCourseBreakdown({
      courseId: enr.courseId,
      courseTitle: enr.title,
      units: courseUnits,
      lessons: courseLessons,
      quizzesById,
      progressByLesson,
      submissionByLesson,
      nowMs,
    });
    const total = courseLessons.length;
    const pct =
      total > 0 ? Math.round((breakdown.completedLessons / total) * 100) : 0;
    const submittedCount = breakdown.assignments.filter(
      (a) => a.submittedAt,
    ).length;
    courses.push({
      courseId: enr.courseId,
      title: enr.title,
      subject: enr.subject,
      grade: enr.grade as TrackedCourseReport["grade"],
      medium: enr.medium as TrackedCourseReport["medium"],
      teacherName: enr.teacherName,
      enrolledAt: enr.enrolledAt,
      completedLessons: breakdown.completedLessons,
      inProgressLessons: breakdown.inProgressLessons,
      totalPublishedLessons: total,
      completionPercent: pct,
      totalWatchedSec: breakdown.totalWatchedSec,
      quizAttemptsCount: breakdown.quizAttempts.length,
      averageQuizPercent: avgOrNull(
        breakdown.quizAttempts.map((q) => q.percent),
      ),
      assignmentsSubmitted: submittedCount,
      assignmentsTotal: breakdown.assignments.length,
      overdueCount: breakdown.overdueCount,
      lastActivityAt: breakdown.lastActivityAt,
      lessons: breakdown.trackedLessons,
    });
    totalPublishedLessons += total;
    completedLessons += breakdown.completedLessons;
    inProgressLessons += breakdown.inProgressLessons;
    totalWatchedSec += breakdown.totalWatchedSec;
    overdueCount += breakdown.overdueCount;
    dueSoonCount += breakdown.dueSoonCount;
    bump(breakdown.lastActivityAt);
    allQuizAttempts.push(...breakdown.quizAttempts);
    allAssignments.push(...breakdown.assignments);
  }

  allQuizAttempts.sort((a, b) => b.attemptedAt.localeCompare(a.attemptedAt));
  const doubts: TrackedDoubtItem[] = doubtRows.map((d) => {
    bump(d.createdAt);
    return {
      id: d.id,
      courseId: d.courseId,
      courseTitle: courseTitleById.get(d.courseId) ?? "Course",
      body: d.body,
      upvotes: d.upvotes,
      replyBody: d.replyBody,
      replyAt: d.replyAt,
      createdAt: d.createdAt,
    };
  });
  const activity = events.map((ev) => {
    bump(ev.createdAt);
    return mapActivityEvent(ev, courseTitleById, lessonTitleById);
  });

  return {
    student: studentInfo,
    summary: buildParentReportSummary({
      enrolledCourses: enrollments.length,
      totalPublishedLessons,
      completedLessons,
      inProgressLessons,
      totalWatchedSec,
      overdueCount,
      dueSoonCount,
      quizAttempts: allQuizAttempts,
      assignments: allAssignments,
      doubts,
      lastActivityAt,
    }),
    courses,
    quizAttempts: allQuizAttempts,
    assignments: allAssignments,
    doubts,
    activity,
  };
}
