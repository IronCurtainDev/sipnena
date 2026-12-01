import {
  getLessonsForCourse,
  pickLocalized,
  type CourseStoreState,
  type Quiz,
  type QuizAttemptRecord,
} from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import type { QuestionResultItem, QuizResultSummary } from "./result-types";

function letterAnswersToIndexes(answers: number[]): number[] {
  return answers;
}

export function findLatestQuizAttempt(
  store: CourseStoreState,
  studentId: string,
  quizId: string,
): { attempt: QuizAttemptRecord; courseId: string; lessonId: string } | null {
  let latest: {
    attempt: QuizAttemptRecord;
    courseId: string;
    lessonId: string;
  } | null = null;
  for (const row of store.progress) {
    if (row.studentId !== studentId) continue;
    for (const attempt of row.quizAttempts ?? []) {
      if (attempt.quizId !== quizId) continue;
      if (!latest || attempt.at > latest.attempt.at) {
        latest = {
          attempt,
          courseId: row.courseId,
          lessonId: row.lessonId,
        };
      }
    }
  }
  return latest;
}

export function buildQuizResultFromAttempt(
  store: CourseStoreState,
  quiz: Quiz,
  attempt: QuizAttemptRecord,
  lang: AppLanguage,
): QuizResultSummary {
  const questions = quiz.questionIds
    .map((id) => store.questions.find((q) => q.id === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));
  const answers = letterAnswersToIndexes(attempt.answers);
  const items: QuestionResultItem[] = questions.map((q, idx) => {
    const chosenIndex = answers[idx] ?? -1;
    const isCorrect = chosenIndex === q.correctIndex;
    return {
      id: idx + 1,
      questionNumber: idx + 1,
      title: pickLocalized(q.prompt, lang),
      topicTitle: q.subject,
      isCorrect,
      userAnswer:
        chosenIndex >= 0
          ? pickLocalized(q.options[chosenIndex] ?? {}, lang)
          : "",
      correctAnswer: pickLocalized(q.options[q.correctIndex] ?? {}, lang),
      teacherTip: pickLocalized(q.explanation, lang),
      lessonRef: "",
      marks: isCorrect ? 1 : 0,
    };
  });
  const passScore =
    quiz.passMark > 0
      ? Math.ceil((quiz.passMark / 100) * Math.max(1, questions.length))
      : Math.max(1, Math.ceil(questions.length / 2));
  const tip =
    lang === "si"
      ? "වැරදි පිළිතුරු නැවත ඉගෙන ගෙන උත්සාහ කරන්න."
      : lang === "ta"
        ? "தவறான பதில்களை மீண்டும் படித்து முயற்சிக்கவும்."
        : "Review wrong answers and try again.";
  return {
    score: attempt.score,
    totalQuestions: attempt.total || questions.length,
    passScore,
    isPassed: attempt.score >= passScore,
    timeSpent: "—",
    attemptsUsed: 1,
    unitTitle: pickLocalized(quiz.title, lang),
    scienceTip: tip,
    questions: items,
  };
}

export function nextLessonAfter(
  store: CourseStoreState,
  courseId: string,
  lessonId: string,
): string | null {
  const lessons = getLessonsForCourse(store, courseId, {
    includeDrafts: false,
  });
  const idx = lessons.findIndex((l) => l.id === lessonId);
  if (idx < 0 || idx + 1 >= lessons.length) return null;
  return lessons[idx + 1]?.id ?? null;
}
