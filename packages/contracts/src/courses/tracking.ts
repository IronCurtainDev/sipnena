import { z } from "zod";
import {
  COURSE_ENROLLMENT_SOURCES,
  COURSE_LESSON_KINDS,
  COURSE_PROGRESS_STATUSES,
  courseGradeSchema,
  courseMediumSchema,
} from "./schemas";
import { dataEnvelope } from "./ops";
import { studentQuizAttemptResultItemSchema } from "../student/schemas";

export const LEARNING_EVENT_TYPES = [
  "lesson_opened",
  "video_progress",
  "lesson_completed",
  "quiz_submitted",
  "assignment_submitted",
  "assignment_graded",
  "doubt_asked",
  "doubt_replied",
  "note_saved",
] as const;

export const TRACKED_ASSIGNMENT_STATUSES = [
  "graded",
  "submitted",
  "overdue",
  "due-soon",
  "upcoming",
  "not-submitted",
] as const;

export const learningActivityEventSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    courseTitle: z.string(),
    lessonId: z.string().nullable(),
    lessonTitle: z.string().nullable(),
    eventType: z.enum(LEARNING_EVENT_TYPES),
    summary: z.string(),
    metadata: z.record(z.string(), z.unknown()),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "LearningActivityEvent" });

export const trackedLessonItemSchema = z
  .object({
    lessonId: z.string().min(1),
    unitId: z.string().min(1),
    unitTitle: z.string(),
    title: z.string().min(1),
    kind: z.enum(COURSE_LESSON_KINDS),
    order: z.number().int().nonnegative(),
    durationMin: z.number().int().nullable(),
    dueAt: z.string().nullable(),
    status: z.enum(COURSE_PROGRESS_STATUSES),
    watchedSec: z.number().int().nonnegative(),
    watchedPercent: z.number().int().min(0).max(100),
    lastPositionSec: z.number().int().nonnegative(),
    viewCount: z.number().int().nonnegative(),
    firstStartedAt: z.string().nullable(),
    completedAt: z.string().nullable(),
    updatedAt: z.string().nullable(),
    studentNotes: z.string().nullable(),
    quizAttemptsCount: z.number().int().nonnegative(),
    bestQuizScore: z.number().int().nullable(),
    bestQuizTotal: z.number().int().nullable(),
    bestQuizPassed: z.boolean().nullable(),
    submissionStatus: z.enum(TRACKED_ASSIGNMENT_STATUSES).nullable(),
    submissionScore: z.number().int().nullable(),
    submissionMaxScore: z.number().int().nullable(),
  })
  .meta({ id: "TrackedLessonItem" });

export const trackedQuizAttemptSchema = z
  .object({
    courseId: z.string().min(1),
    courseTitle: z.string(),
    lessonId: z.string().min(1),
    lessonTitle: z.string(),
    quizId: z.string().min(1),
    quizTitle: z.string(),
    score: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
    percent: z.number().int().min(0).max(100),
    passMark: z.number().int().min(0).max(100),
    isPassed: z.boolean(),
    attemptedAt: z.string(),
    results: z.array(studentQuizAttemptResultItemSchema),
  })
  .meta({ id: "TrackedQuizAttempt" });

export const trackedAssignmentItemSchema = z
  .object({
    courseId: z.string().min(1),
    courseTitle: z.string(),
    lessonId: z.string().min(1),
    lessonTitle: z.string(),
    dueAt: z.string().nullable(),
    status: z.enum(TRACKED_ASSIGNMENT_STATUSES),
    submissionId: z.string().nullable(),
    text: z.string().nullable(),
    photoLabel: z.string().nullable(),
    fileId: z.string().nullable(),
    submittedAt: z.string().nullable(),
    isLate: z.boolean(),
    score: z.number().int().nullable(),
    maxScore: z.number().int(),
    teacherComment: z.string().nullable(),
    gradedAt: z.string().nullable(),
  })
  .meta({ id: "TrackedAssignmentItem" });

export const trackedDoubtItemSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    courseTitle: z.string(),
    body: z.string().min(1),
    upvotes: z.number().int().nonnegative(),
    replyBody: z.string().nullable(),
    replyAt: z.string().nullable(),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "TrackedDoubtItem" });

export const trackedCourseReportSchema = z
  .object({
    courseId: z.string().min(1),
    title: z.string().min(1),
    subject: z.string().min(1),
    grade: courseGradeSchema,
    medium: courseMediumSchema,
    teacherName: z.string().nullable(),
    enrolledAt: z.iso.datetime(),
    completedLessons: z.number().int().nonnegative(),
    inProgressLessons: z.number().int().nonnegative(),
    totalPublishedLessons: z.number().int().nonnegative(),
    completionPercent: z.number().int().min(0).max(100),
    totalWatchedSec: z.number().int().nonnegative(),
    quizAttemptsCount: z.number().int().nonnegative(),
    averageQuizPercent: z.number().int().min(0).max(100).nullable(),
    assignmentsSubmitted: z.number().int().nonnegative(),
    assignmentsTotal: z.number().int().nonnegative(),
    overdueCount: z.number().int().nonnegative(),
    lastActivityAt: z.string().nullable(),
    lessons: z.array(trackedLessonItemSchema),
  })
  .meta({ id: "TrackedCourseReport" });

export const trackedStudentSummarySchema = z
  .object({
    enrolledCourses: z.number().int().nonnegative(),
    totalPublishedLessons: z.number().int().nonnegative(),
    completedLessons: z.number().int().nonnegative(),
    inProgressLessons: z.number().int().nonnegative(),
    completionPercent: z.number().int().min(0).max(100),
    totalWatchedSec: z.number().int().nonnegative(),
    quizAttemptsCount: z.number().int().nonnegative(),
    quizPassedCount: z.number().int().nonnegative(),
    averageQuizPercent: z.number().int().min(0).max(100).nullable(),
    assignmentsTotal: z.number().int().nonnegative(),
    assignmentsSubmitted: z.number().int().nonnegative(),
    assignmentsGraded: z.number().int().nonnegative(),
    averageAssignmentPercent: z.number().int().min(0).max(100).nullable(),
    overdueCount: z.number().int().nonnegative(),
    dueSoonCount: z.number().int().nonnegative(),
    doubtsAskedCount: z.number().int().nonnegative(),
    lastActivityAt: z.string().nullable(),
  })
  .meta({ id: "TrackedStudentSummary" });

export const parentChildReportSchema = z
  .object({
    student: z.object({
      studentUserId: z.string().min(1),
      name: z.string().min(1),
      email: z.email(),
      grade: courseGradeSchema.nullable(),
      medium: courseMediumSchema.nullable(),
      relationship: z.string().min(1),
    }),
    summary: trackedStudentSummarySchema,
    courses: z.array(trackedCourseReportSchema),
    quizAttempts: z.array(trackedQuizAttemptSchema),
    assignments: z.array(trackedAssignmentItemSchema),
    doubts: z.array(trackedDoubtItemSchema),
    activity: z.array(learningActivityEventSchema),
  })
  .meta({ id: "ParentChildReport" });

export const parentChildReportResponseSchema = dataEnvelope(
  parentChildReportSchema,
  "ParentChildReportResponse",
);

export const teacherCourseStudentRowSchema = z
  .object({
    enrollmentId: z.string().min(1),
    studentUserId: z.string().min(1),
    studentName: z.string().min(1),
    studentEmail: z.email(),
    grade: courseGradeSchema.nullable(),
    medium: courseMediumSchema.nullable(),
    avatarInitials: z.string(),
    enrolledAt: z.iso.datetime(),
    source: z.enum(COURSE_ENROLLMENT_SOURCES),
    completedLessons: z.number().int().nonnegative(),
    inProgressLessons: z.number().int().nonnegative(),
    totalLessons: z.number().int().nonnegative(),
    completionPercent: z.number().int().min(0).max(100),
    totalWatchedSec: z.number().int().nonnegative(),
    quizAttemptsCount: z.number().int().nonnegative(),
    quizPassedCount: z.number().int().nonnegative(),
    averageQuizPercent: z.number().int().min(0).max(100).nullable(),
    assignmentsSubmitted: z.number().int().nonnegative(),
    assignmentsGraded: z.number().int().nonnegative(),
    assignmentsTotal: z.number().int().nonnegative(),
    averageAssignmentPercent: z.number().int().min(0).max(100).nullable(),
    overdueCount: z.number().int().nonnegative(),
    doubtsCount: z.number().int().nonnegative(),
    lastActivityAt: z.string().nullable(),
  })
  .meta({ id: "TeacherCourseStudentRow" });

export const teacherCourseStudentsOverviewSchema = z
  .object({
    courseId: z.string().min(1),
    cohort: z.object({
      enrolledCount: z.number().int().nonnegative(),
      activeLast7DaysCount: z.number().int().nonnegative(),
      averageCompletionPercent: z.number().int().min(0).max(100),
      averageQuizPercent: z.number().int().min(0).max(100).nullable(),
      pendingGradingCount: z.number().int().nonnegative(),
      overdueLearnersCount: z.number().int().nonnegative(),
    }),
    students: z.array(teacherCourseStudentRowSchema),
  })
  .meta({ id: "TeacherCourseStudentsOverview" });

export const teacherCourseStudentDetailSchema = z
  .object({
    courseId: z.string().min(1),
    courseTitle: z.string().min(1),
    student: teacherCourseStudentRowSchema,
    lessons: z.array(trackedLessonItemSchema),
    quizAttempts: z.array(trackedQuizAttemptSchema),
    assignments: z.array(trackedAssignmentItemSchema),
    doubts: z.array(trackedDoubtItemSchema),
    activity: z.array(learningActivityEventSchema),
  })
  .meta({ id: "TeacherCourseStudentDetail" });

export const teacherCourseStudentsOverviewResponseSchema = dataEnvelope(
  teacherCourseStudentsOverviewSchema,
  "TeacherCourseStudentsOverviewResponse",
);
export const teacherCourseStudentDetailResponseSchema = dataEnvelope(
  teacherCourseStudentDetailSchema,
  "TeacherCourseStudentDetailResponse",
);

export type LearningEventType = (typeof LEARNING_EVENT_TYPES)[number];
export type LearningActivityEvent = z.infer<typeof learningActivityEventSchema>;
export type TrackedLessonItem = z.infer<typeof trackedLessonItemSchema>;
export type TrackedQuizAttempt = z.infer<typeof trackedQuizAttemptSchema>;
export type TrackedAssignmentItem = z.infer<typeof trackedAssignmentItemSchema>;
export type TrackedDoubtItem = z.infer<typeof trackedDoubtItemSchema>;
export type TrackedCourseReport = z.infer<typeof trackedCourseReportSchema>;
export type TrackedStudentSummary = z.infer<typeof trackedStudentSummarySchema>;
export type ParentChildReport = z.infer<typeof parentChildReportSchema>;
export type TeacherCourseStudentRow = z.infer<
  typeof teacherCourseStudentRowSchema
>;
export type TeacherCourseStudentsOverview = z.infer<
  typeof teacherCourseStudentsOverviewSchema
>;
export type TeacherCourseStudentDetail = z.infer<
  typeof teacherCourseStudentDetailSchema
>;
