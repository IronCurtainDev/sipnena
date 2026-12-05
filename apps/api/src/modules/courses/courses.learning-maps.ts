import {
  courseAssignmentSubmission,
  courseProgress,
} from "../../db/schema/courses-ops";

export function mapProgress(row: typeof courseProgress.$inferSelect) {
  let quizAttempts: Record<string, unknown>[] = [];
  try {
    const parsed: unknown = JSON.parse(row.quizAttemptsJson);
    if (Array.isArray(parsed)) {
      quizAttempts = parsed.filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object",
      );
    }
  } catch {
    quizAttempts = [];
  }
  return {
    id: row.id,
    studentUserId: row.studentUserId,
    courseId: row.courseId,
    lessonId: row.lessonId,
    status: row.status as "not-started" | "in-progress" | "completed",
    watchedSec: row.watchedSec,
    completedAt: row.completedAt,
    quizAttempts,
    updatedAt: row.updatedAt,
  };
}

export function appendQuizAttempt(
  existingJson: string,
  attempt: Record<string, unknown>,
) {
  let attempts: Record<string, unknown>[] = [];
  try {
    const parsed: unknown = JSON.parse(existingJson);
    if (Array.isArray(parsed)) {
      attempts = parsed.filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object",
      );
    }
  } catch {
    attempts = [];
  }
  return JSON.stringify([attempt, ...attempts]);
}

export function mapSubmission(
  row: typeof courseAssignmentSubmission.$inferSelect,
) {
  return {
    id: row.id,
    courseId: row.courseId,
    lessonId: row.lessonId,
    studentUserId: row.studentUserId,
    studentName: row.studentName,
    text: row.textBody,
    fileId: row.fileId,
    photoLabel: row.photoLabel,
    submittedAt: row.submittedAt,
    score: row.score,
    maxScore: row.maxScore,
    teacherComment: row.teacherComment,
    gradedAt: row.gradedAt,
  };
}
