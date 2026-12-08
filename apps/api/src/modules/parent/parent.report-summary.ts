import type {
  ParentChildReport,
  TrackedAssignmentItem,
  TrackedDoubtItem,
  TrackedQuizAttempt,
  TrackedStudentSummary,
} from "@repo/contracts";
import { avgOrNull } from "../courses/courses.teacher-tracking";

export function emptyParentReport(
  student: ParentChildReport["student"],
): ParentChildReport {
  return {
    student,
    summary: {
      enrolledCourses: 0,
      totalPublishedLessons: 0,
      completedLessons: 0,
      inProgressLessons: 0,
      completionPercent: 0,
      totalWatchedSec: 0,
      quizAttemptsCount: 0,
      quizPassedCount: 0,
      averageQuizPercent: null,
      assignmentsTotal: 0,
      assignmentsSubmitted: 0,
      assignmentsGraded: 0,
      averageAssignmentPercent: null,
      overdueCount: 0,
      dueSoonCount: 0,
      doubtsAskedCount: 0,
      lastActivityAt: null,
    },
    courses: [],
    quizAttempts: [],
    assignments: [],
    doubts: [],
    activity: [],
  };
}

export function buildParentReportSummary(input: {
  enrolledCourses: number;
  totalPublishedLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  totalWatchedSec: number;
  overdueCount: number;
  dueSoonCount: number;
  quizAttempts: TrackedQuizAttempt[];
  assignments: TrackedAssignmentItem[];
  doubts: TrackedDoubtItem[];
  lastActivityAt: string | null;
}): TrackedStudentSummary {
  const gradedAssignments = input.assignments.filter(
    (a) => a.score !== null && a.maxScore > 0,
  );
  return {
    enrolledCourses: input.enrolledCourses,
    totalPublishedLessons: input.totalPublishedLessons,
    completedLessons: input.completedLessons,
    inProgressLessons: input.inProgressLessons,
    completionPercent:
      input.totalPublishedLessons > 0
        ? Math.round(
            (input.completedLessons / input.totalPublishedLessons) * 100,
          )
        : 0,
    totalWatchedSec: input.totalWatchedSec,
    quizAttemptsCount: input.quizAttempts.length,
    quizPassedCount: input.quizAttempts.filter((q) => q.isPassed).length,
    averageQuizPercent: avgOrNull(input.quizAttempts.map((q) => q.percent)),
    assignmentsTotal: input.assignments.length,
    assignmentsSubmitted: input.assignments.filter((a) => a.submittedAt).length,
    assignmentsGraded: gradedAssignments.length,
    averageAssignmentPercent: avgOrNull(
      gradedAssignments.map((a) =>
        Math.round(((a.score ?? 0) / a.maxScore) * 100),
      ),
    ),
    overdueCount: input.overdueCount,
    dueSoonCount: input.dueSoonCount,
    doubtsAskedCount: input.doubts.length,
    lastActivityAt: input.lastActivityAt,
  };
}
