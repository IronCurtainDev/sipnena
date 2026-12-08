import type {
  CourseDetail,
  CourseProgress,
  StudentQuizAttemptResult,
} from "@repo/contracts";
import type { QuizResultSummary } from "./result-types";

type StoredAttempt = {
  quizId: string;
  score: number;
  total: number;
  at: string;
  results?: StudentQuizAttemptResult["results"];
};

function parseStoredAttempt(
  raw: Record<string, unknown>,
): StoredAttempt | null {
  if (
    typeof raw.quizId !== "string" ||
    typeof raw.score !== "number" ||
    typeof raw.total !== "number" ||
    typeof raw.at !== "string"
  ) {
    return null;
  }
  return {
    quizId: raw.quizId,
    score: raw.score,
    total: raw.total,
    at: raw.at,
    results: Array.isArray(raw.results)
      ? (raw.results as StoredAttempt["results"])
      : undefined,
  };
}

export function findLatestQuizAttemptInProgress(
  rows: CourseProgress[],
  quizId: string,
): { attempt: StoredAttempt; courseId: string; lessonId: string } | null {
  let latest: {
    attempt: StoredAttempt;
    courseId: string;
    lessonId: string;
  } | null = null;
  for (const row of rows) {
    for (const raw of row.quizAttempts) {
      const attempt = parseStoredAttempt(raw);
      if (!attempt || attempt.quizId !== quizId) continue;
      if (!latest || attempt.at > latest.attempt.at) {
        latest = { attempt, courseId: row.courseId, lessonId: row.lessonId };
      }
    }
  }
  return latest;
}

export function buildQuizResultFromStoredAttempt(
  attempt: StoredAttempt,
  quizTitle: string,
  passMark: number,
): QuizResultSummary {
  const results = attempt.results ?? [];
  const passScore =
    passMark > 0
      ? Math.ceil((passMark / 100) * Math.max(1, attempt.total))
      : Math.max(1, Math.ceil(attempt.total / 2));
  return {
    score: attempt.score,
    totalQuestions: attempt.total,
    passScore,
    isPassed: attempt.score >= passScore,
    timeSpent: "—",
    attemptsUsed: 1,
    unitTitle: quizTitle,
    scienceTip: "Review wrong answers and try again.",
    questions: results.map((item, idx) => ({
      id: idx + 1,
      questionNumber: idx + 1,
      title: item.prompt,
      topicTitle: "Quiz",
      isCorrect: item.isCorrect,
      userAnswer: item.selected >= 0 ? (item.options[item.selected] ?? "") : "",
      correctAnswer: item.options[item.correctIndex] ?? "",
      teacherTip: item.explanation,
      lessonRef: "",
      marks: item.isCorrect ? 1 : 0,
    })),
  };
}

export function nextLessonAfterInCourse(
  course: CourseDetail | undefined,
  lessonId: string,
): string | null {
  if (!course) return null;
  const lessons = course.lessons;
  const idx = lessons.findIndex((l) => l.id === lessonId);
  if (idx < 0 || idx + 1 >= lessons.length) return null;
  return lessons[idx + 1]?.id ?? null;
}
