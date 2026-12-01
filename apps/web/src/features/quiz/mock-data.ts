import type { AppLanguage } from "@/lib/language";
import type { QuizQuestion } from "./types";

/** Quiz content comes from teacher-authored quizzes in localStorage. */
export function getSampleQuizQuestions(_lang: AppLanguage): QuizQuestion[] {
  return [];
}

export const SAMPLE_QUIZ_QUESTIONS: QuizQuestion[] = [];
