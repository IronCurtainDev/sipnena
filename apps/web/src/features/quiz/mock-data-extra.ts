export interface LocalizedQuestionData {
  id: number;
  questionNumber: number;
  diagramType: "plane_reflection" | "concave_focus" | "convex_diverge";
  incidentAngle?: number;
  reflectedAngle?: number;
  showLawBadge?: boolean;
  gradeBadge: string;
  subjectBadge: string;
  title: string;
  options: Array<{
    id: string;
    isCorrect: boolean;
    text: string;
    subtext: string;
  }>;
  explanation: {
    title: string;
    body: string;
    formula?: string;
    textbookRef: string;
  };
}

export const EXTRA_QUIZ_QUESTIONS: LocalizedQuestionData[] = [];
