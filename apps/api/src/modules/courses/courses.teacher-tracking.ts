import type {
  TeacherCourseStudentRow,
  TeacherCourseStudentsOverview,
} from "@repo/contracts";
import { desc, eq } from "drizzle-orm";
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
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { requireActiveTeacher, requireOwnedCourse } from "./courses.guards";
import { buildTrackedCourseBreakdown } from "./courses.tracking-builder";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function avgOrNull(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, n) => sum + n, 0) / values.length);
}

function initialsFrom(name: string, saved?: string | null): string {
  if (saved?.trim()) return saved.trim().slice(0, 3).toUpperCase();
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "ST";
}

export function buildTeacherStudentRow(options: {
  enrollment: {
    id: string;
    studentUserId: string;
    source: string;
    enrolledAt: string;
    name: string;
    email: string;
    grade: number | null;
    medium: string | null;
    avatarInitials: string | null;
  };
  totalLessons: number;
  breakdown: ReturnType<typeof buildTrackedCourseBreakdown>;
  doubtsCount: number;
}): TeacherCourseStudentRow {
  const { enrollment, totalLessons, breakdown, doubtsCount } = options;
  const completionPercent =
    totalLessons > 0
      ? Math.round((breakdown.completedLessons / totalLessons) * 100)
      : 0;
  const submitted = breakdown.assignments.filter((a) => a.submittedAt).length;
  const graded = breakdown.assignments.filter(
    (a) => a.score !== null && a.maxScore > 0,
  );
  return {
    enrollmentId: enrollment.id,
    studentUserId: enrollment.studentUserId,
    studentName: enrollment.name,
    studentEmail: enrollment.email,
    grade: (enrollment.grade as TeacherCourseStudentRow["grade"]) ?? null,
    medium: (enrollment.medium as TeacherCourseStudentRow["medium"]) ?? null,
    avatarInitials: initialsFrom(enrollment.name, enrollment.avatarInitials),
    enrolledAt: enrollment.enrolledAt,
    source: enrollment.source as TeacherCourseStudentRow["source"],
    completedLessons: breakdown.completedLessons,
    inProgressLessons: breakdown.inProgressLessons,
    totalLessons,
    completionPercent,
    totalWatchedSec: breakdown.totalWatchedSec,
    quizAttemptsCount: breakdown.quizAttempts.length,
    quizPassedCount: breakdown.quizAttempts.filter((q) => q.isPassed).length,
    averageQuizPercent: avgOrNull(breakdown.quizAttempts.map((q) => q.percent)),
    assignmentsSubmitted: submitted,
    assignmentsGraded: graded.length,
    assignmentsTotal: breakdown.assignments.length,
    averageAssignmentPercent: avgOrNull(
      graded.map((a) => Math.round(((a.score ?? 0) / a.maxScore) * 100)),
    ),
    overdueCount: breakdown.overdueCount,
    doubtsCount,
    lastActivityAt: breakdown.lastActivityAt,
  };
}

export async function getTeacherCourseStudentsOverview(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
): Promise<TeacherCourseStudentsOverview> {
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

  const [
    enrollments,
    units,
    lessons,
    quizzes,
    progressRows,
    submissionRows,
    doubtRows,
  ] = await Promise.all([
    db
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
      .where(eq(courseEnrollment.courseId, courseId))
      .orderBy(desc(courseEnrollment.enrolledAt)),
    db.select().from(courseUnit).where(eq(courseUnit.courseId, courseId)),
    db.select().from(courseLesson).where(eq(courseLesson.courseId, courseId)),
    db.select().from(courseQuiz).where(eq(courseQuiz.courseId, courseId)),
    db
      .select()
      .from(courseProgress)
      .where(eq(courseProgress.courseId, courseId)),
    db
      .select()
      .from(courseAssignmentSubmission)
      .where(eq(courseAssignmentSubmission.courseId, courseId)),
    db
      .select({ authorUserId: courseDoubt.authorUserId })
      .from(courseDoubt)
      .where(eq(courseDoubt.courseId, courseId)),
  ]);

  const quizzesById = new Map(quizzes.map((q) => [q.id, q]));
  const doubtsByStudent = new Map<string, number>();
  for (const d of doubtRows) {
    doubtsByStudent.set(
      d.authorUserId,
      (doubtsByStudent.get(d.authorUserId) ?? 0) + 1,
    );
  }

  const nowMs = Date.now();
  const activeCutoff = nowMs - SEVEN_DAYS_MS;
  const students: TeacherCourseStudentRow[] = [];
  const quizPercents: number[] = [];
  let activeLast7DaysCount = 0;
  let pendingGradingCount = 0;
  let overdueLearnersCount = 0;

  for (const enr of enrollments) {
    const stuProgress = new Map(
      progressRows
        .filter((p) => p.studentUserId === enr.studentUserId)
        .map((p) => [p.lessonId, p]),
    );
    const stuSubs = new Map(
      submissionRows
        .filter((s) => s.studentUserId === enr.studentUserId)
        .map((s) => [s.lessonId, s]),
    );
    const breakdown = buildTrackedCourseBreakdown({
      courseId,
      courseTitle: courseRow.title,
      units,
      lessons,
      quizzesById,
      progressByLesson: stuProgress,
      submissionByLesson: stuSubs,
      nowMs,
    });
    const row = buildTeacherStudentRow({
      enrollment: enr,
      totalLessons: lessons.length,
      breakdown,
      doubtsCount: doubtsByStudent.get(enr.studentUserId) ?? 0,
    });
    students.push(row);
    for (const att of breakdown.quizAttempts) quizPercents.push(att.percent);
    pendingGradingCount += breakdown.assignments.filter(
      (a) => a.status === "submitted",
    ).length;
    if (row.overdueCount > 0) overdueLearnersCount += 1;
    if (row.lastActivityAt && Date.parse(row.lastActivityAt) >= activeCutoff) {
      activeLast7DaysCount += 1;
    }
  }

  return {
    courseId,
    cohort: {
      enrolledCount: students.length,
      activeLast7DaysCount,
      averageCompletionPercent:
        avgOrNull(students.map((s) => s.completionPercent)) ?? 0,
      averageQuizPercent: avgOrNull(quizPercents),
      pendingGradingCount,
      overdueLearnersCount,
    },
    students,
  };
}
