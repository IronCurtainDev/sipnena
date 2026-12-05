import type { QuizResultSummary } from "./result-types";

export function getQuizResultMock(isPassed: boolean): QuizResultSummary {
  return {
    score: 0,
    totalQuestions: 0,
    passScore: 0,
    isPassed,
    timeSpent: "—",
    attemptsUsed: 0,
    unitTitle: "Quiz result",
    scienceTip: "Take quizzes inside your published lessons.",
    questions: [],
  };
}

export const MOCK_FAIL_RESULT: QuizResultSummary = getQuizResultMock(false);
export const MOCK_PASS_RESULT: QuizResultSummary = getQuizResultMock(true);
