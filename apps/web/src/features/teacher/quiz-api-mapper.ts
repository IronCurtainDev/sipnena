import type {
  CourseQuestion,
  CourseQuiz,
  SaveCourseQuizRequest,
} from "@repo/contracts";
import type { Question, Quiz } from "@/data/courses";

export function quizFromApi(quiz: CourseQuiz): Quiz {
  return {
    id: quiz.id,
    title: quiz.title,
    subject: quiz.subject ?? undefined,
    grade: quiz.grade ?? undefined,
    courseId: quiz.courseId ?? undefined,
    unitId: quiz.unitId ?? undefined,
    questionIds: [...quiz.questionIds],
    passMark: quiz.passMark,
    timeLimitMin: quiz.timeLimitMin ?? undefined,
    retriesAllowed: quiz.retriesAllowed,
    dueAt: quiz.dueAt ?? undefined,
    status: quiz.status,
  };
}

export function questionFromApi(question: CourseQuestion): Question {
  return {
    id: question.id,
    prompt: question.prompt,
    options: [...question.options],
    correctIndex: question.correctIndex,
    explanation: question.explanation,
    subject: question.subject,
    grade: question.grade,
    nieUnitId: question.nieUnitId ?? undefined,
    source: (question.source as Question["source"]) ?? "teacher",
    sourceRef: question.sourceRef ?? undefined,
    difficulty: (question.difficulty ?? 2) as Question["difficulty"],
    imageUrl: question.imageUrl ?? undefined,
  };
}

export function toSaveQuizRequest(
  quiz: Quiz,
  questions: Question[],
): SaveCourseQuizRequest {
  return {
    title: quiz.title,
    courseId: quiz.courseId ?? null,
    unitId: quiz.unitId ?? null,
    subject: quiz.subject ?? null,
    grade: quiz.grade ?? null,
    passMark: quiz.passMark,
    timeLimitMin: quiz.timeLimitMin ?? null,
    retriesAllowed: quiz.retriesAllowed,
    dueAt: quiz.dueAt ?? null,
    status: quiz.status,
    questions: questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      subject: q.subject,
      grade: q.grade,
      nieUnitId: q.nieUnitId ?? null,
      source: q.source ?? null,
      sourceRef: q.sourceRef ?? null,
      difficulty: q.difficulty ?? null,
      imageUrl: q.imageUrl ?? null,
    })),
  };
}
