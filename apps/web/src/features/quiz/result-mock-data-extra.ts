import type { AppLanguage } from "@/lib/language";

export interface LocalizedResultItem {
  id: number;
  questionNumber: number;
  isCorrect: boolean;
  marks: number;
  title: Record<AppLanguage, string>;
  topicTitle: Record<AppLanguage, string>;
  userAnswer: Record<AppLanguage, string>;
  correctAnswer: Record<AppLanguage, string>;
  teacherTip: Record<AppLanguage, string>;
  lessonRef: Record<AppLanguage, string>;
}

export const EXTRA_RESULT_QUESTIONS: LocalizedResultItem[] = [];
