import type { AppLanguage } from "@/lib/language";
import type { QuizResultSummary } from "./result-types";

export function getQuizResultMock(
  lang: AppLanguage,
  isPassed: boolean,
): QuizResultSummary {
  const unitTitle =
    lang === "si"
      ? "ප්‍රශ්නාවලි ප්‍රතිඵලය"
      : lang === "ta"
        ? "வினாடி வினா முடிவு"
        : "Quiz result";
  return {
    score: 0,
    totalQuestions: 0,
    passScore: 0,
    isPassed,
    timeSpent: "—",
    attemptsUsed: 0,
    unitTitle,
    scienceTip:
      lang === "si"
        ? "පාඩම් තුළ ප්‍රශ්නාවලි උත්සාහ කරන්න."
        : lang === "ta"
          ? "பாடங்களில் உள்ள வினாடி வினாக்களை முயற்சிக்கவும்."
          : "Take quizzes inside your published lessons.",
    questions: [],
  };
}

export const MOCK_FAIL_RESULT: QuizResultSummary = getQuizResultMock(
  "en",
  false,
);
export const MOCK_PASS_RESULT: QuizResultSummary = getQuizResultMock(
  "en",
  true,
);
