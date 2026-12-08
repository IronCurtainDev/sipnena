import type { StudentQuizAttemptRequest } from "@repo/contracts";
import { asc, eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import {
  courseLesson,
  courseQuestion,
  courseQuiz,
} from "../../db/schema/courses";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { findEnrollment } from "./courses.enrollment-db";
import { upsertProgress } from "./courses.learning";
import { mapQuestion, mapQuiz } from "./courses.quizzes";
import { nowIso } from "./courses.guards";
import { recordLearningEvent } from "./courses.tracing";

function mapStudentPlayQuestion(row: Parameters<typeof mapQuestion>[0]) {
  const mapped = mapQuestion(row);
  return {
    id: mapped.id,
    ownerUserId: mapped.ownerUserId,
    quizId: mapped.quizId,
    prompt: mapped.prompt,
    options: mapped.options,
    subject: mapped.subject,
    grade: mapped.grade,
    nieUnitId: mapped.nieUnitId,
    source: mapped.source,
    sourceRef: mapped.sourceRef,
    difficulty: mapped.difficulty,
    imageUrl: mapped.imageUrl,
    createdAt: mapped.createdAt,
    updatedAt: mapped.updatedAt,
  };
}

async function resolveQuizCourseId(
  db: ReturnType<typeof createDb>,
  quizId: string,
  quizCourseId: string | null,
) {
  if (quizCourseId) return quizCourseId;
  const [lesson] = await db
    .select({ courseId: courseLesson.courseId })
    .from(courseLesson)
    .where(eq(courseLesson.quizId, quizId))
    .limit(1);
  return lesson?.courseId ?? null;
}

async function loadPublishedQuizContext(
  env: Bindings,
  studentUserId: string,
  quizId: string,
) {
  const db = createDb(env.DB);
  const [row] = await db
    .select()
    .from(courseQuiz)
    .where(eq(courseQuiz.id, quizId))
    .limit(1);
  if (!row) {
    throw new AppError("COURSE_QUIZ_NOT_FOUND", "Quiz not found", 404);
  }
  if (row.status !== "published") {
    throw new AppError("FORBIDDEN", "Quiz is not published", 403);
  }

  const courseId = await resolveQuizCourseId(db, quizId, row.courseId);
  if (!courseId || !(await findEnrollment(db, courseId, studentUserId))) {
    throw new AppError("FORBIDDEN", "You are not enrolled in this course", 403);
  }

  const questionRows = await db
    .select()
    .from(courseQuestion)
    .where(eq(courseQuestion.quizId, quizId))
    .orderBy(asc(courseQuestion.createdAt), asc(courseQuestion.id));

  return { db, row, courseId, questionRows };
}

export async function getPublishedQuizForStudent(
  env: Bindings,
  studentUserId: string,
  quizId: string,
) {
  const { row, questionRows } = await loadPublishedQuizContext(
    env,
    studentUserId,
    quizId,
  );
  const mapped = questionRows.map(mapStudentPlayQuestion);
  return {
    ...mapQuiz(
      row,
      mapped.map((q) => q.id),
    ),
    questions: mapped,
  };
}

export async function scorePublishedQuizForStudent(
  env: Bindings,
  studentUserId: string,
  quizId: string,
  answers: number[],
) {
  const { row, questionRows } = await loadPublishedQuizContext(
    env,
    studentUserId,
    quizId,
  );
  if (questionRows.length === 0) {
    throw new AppError("FORBIDDEN", "Quiz has no questions", 403);
  }
  if (answers.length !== questionRows.length) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Answer count must match question count",
      400,
    );
  }

  const results = questionRows.map((questionRow, idx) => {
    const question = mapQuestion(questionRow);
    const selected = answers[idx] ?? -1;
    const maxIndex = Math.max(0, question.options.length - 1);
    const safeSelected = selected >= 0 && selected <= maxIndex ? selected : -1;
    const isCorrect =
      safeSelected >= 0 && safeSelected === question.correctIndex;
    return {
      questionId: question.id,
      selected: safeSelected,
      correctIndex: question.correctIndex,
      isCorrect,
      prompt: question.prompt,
      options: question.options,
      explanation: question.explanation,
    };
  });

  const score = results.filter((r) => r.isCorrect).length;
  const total = results.length;
  const passScore =
    row.passMark > 0
      ? Math.ceil((row.passMark / 100) * Math.max(1, total))
      : Math.max(1, Math.ceil(total / 2));
  const isPassed = score >= passScore;
  const attemptedAt = nowIso();

  return {
    score,
    total,
    passMark: row.passMark,
    isPassed,
    attemptedAt,
    results,
  };
}

export async function submitPublishedQuizAttemptForStudent(
  env: Bindings,
  studentUserId: string,
  quizId: string,
  input: StudentQuizAttemptRequest,
) {
  const { db, row } = await loadPublishedQuizContext(
    env,
    studentUserId,
    quizId,
  );
  const scored = await scorePublishedQuizForStudent(
    env,
    studentUserId,
    quizId,
    input.answers,
  );
  const quizAttempt = {
    quizId,
    score: scored.score,
    total: scored.total,
    at: scored.attemptedAt,
    answers: input.answers,
    results: scored.results,
  };
  await upsertProgress(env, studentUserId, {
    courseId: input.courseId,
    lessonId: input.lessonId,
    status: scored.isPassed ? "completed" : "in-progress",
    quizAttempt,
  });
  const pct =
    scored.total > 0 ? Math.round((scored.score / scored.total) * 100) : 0;
  await recordLearningEvent(db, {
    studentUserId,
    courseId: input.courseId,
    lessonId: input.lessonId,
    eventType: "quiz_submitted",
    summary: `Quiz "${row.title}": ${scored.score}/${scored.total} (${pct}%) · ${scored.isPassed ? "Passed" : "Needs practice"}`,
    metadata: {
      quizId,
      score: scored.score,
      total: scored.total,
      percent: pct,
      isPassed: scored.isPassed,
    },
  });
  return scored;
}
