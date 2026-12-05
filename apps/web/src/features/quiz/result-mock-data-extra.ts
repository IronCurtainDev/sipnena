export interface LocalizedResultItem {
  id: number;
  questionNumber: number;
  isCorrect: boolean;
  marks: number;
  title: string;
  topicTitle: string;
  userAnswer: string;
  correctAnswer: string;
  teacherTip: string;
  lessonRef: string;
}

export const EXTRA_RESULT_QUESTIONS: LocalizedResultItem[] = [];
