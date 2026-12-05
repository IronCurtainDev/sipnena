export interface SubjectProgressItem {
  subject: string;
  completedUnits: number;
  totalUnits: number;
  pct: number;
}

export interface QuizHistoryItem {
  id: string;
  date: string;
  subject: string;
  title: string;
  score: string;
  pct: number;
  trend: string;
}

export interface MistakeBankQuestion {
  id: string;
  subject: string;
  source: string;
  prompt: string;
  wrongAnswer: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const SUBJECT_PROGRESS: SubjectProgressItem[] = [];

export const QUIZ_HISTORY_ITEMS: QuizHistoryItem[] = [];

export const MISTAKE_BANK_ITEMS: MistakeBankQuestion[] = [];
