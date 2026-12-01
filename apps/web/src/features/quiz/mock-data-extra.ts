import type { AppLanguage } from "@/lib/language";

export interface LocalizedQuestionData {
  id: number;
  questionNumber: number;
  diagramType: "plane_reflection" | "concave_focus" | "convex_diverge";
  incidentAngle?: number;
  reflectedAngle?: number;
  showLawBadge?: boolean;
  gradeBadge: Record<AppLanguage, string>;
  subjectBadge: Record<AppLanguage, string>;
  title: Record<AppLanguage, string>;
  options: Array<{
    id: string;
    isCorrect: boolean;
    text: Record<AppLanguage, string>;
    subtext: Record<AppLanguage, string>;
  }>;
  explanation: {
    title: Record<AppLanguage, string>;
    body: Record<AppLanguage, string>;
    formula?: string;
    textbookRef: Record<AppLanguage, string>;
  };
}

export const EXTRA_QUIZ_QUESTIONS: LocalizedQuestionData[] = [];
