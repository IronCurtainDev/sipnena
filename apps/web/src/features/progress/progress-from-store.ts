import {
  pickLocalized,
  type CourseStoreState,
  type Question,
} from "@/data/courses";
import type { LocalizedText } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { MistakeBankQuestion, QuizHistoryItem } from "./mock-data";

function plain(text: string): LocalizedText {
  return { en: text, si: text, ta: text };
}

function formatAttemptDate(iso: string, lang: AppLanguage): LocalizedText {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return plain(iso);
  const formatted = d.toLocaleDateString(
    lang === "si" ? "si-LK" : lang === "ta" ? "ta-LK" : "en-GB",
    { day: "numeric", month: "short" },
  );
  return plain(formatted);
}

export function buildQuizHistoryFromStore(
  store: CourseStoreState,
  studentId: string,
): QuizHistoryItem[] {
  const items: QuizHistoryItem[] = [];
  for (const row of store.progress) {
    if (row.studentId !== studentId) continue;
    for (const attempt of row.quizAttempts ?? []) {
      const quiz = store.quizzes.find((q) => q.id === attempt.quizId);
      const pct =
        attempt.total > 0
          ? Math.round((attempt.score / attempt.total) * 100)
          : 0;
      const trend =
        pct >= 70
          ? plain(pct >= 85 ? "Strong" : "Improving")
          : plain("Needs review");
      items.push({
        id: `${row.lessonId}-${attempt.quizId}-${attempt.at}`,
        localizedDate: formatAttemptDate(attempt.at, "en"),
        subject: quiz?.subject ?? "general",
        localizedTitle: quiz
          ? {
              en: pickLocalized(quiz.title, "en"),
              si: pickLocalized(quiz.title, "si"),
              ta: pickLocalized(quiz.title, "ta"),
            }
          : plain("Quiz"),
        score: `${attempt.score}/${attempt.total}`,
        pct,
        localizedTrend: trend,
      });
    }
  }
  return items.sort((a, b) => b.id.localeCompare(a.id));
}

export function buildMistakeBankFromStore(
  store: CourseStoreState,
  studentId: string,
): MistakeBankQuestion[] {
  const byQuestion = new Map<string, MistakeBankQuestion>();
  for (const row of store.progress) {
    if (row.studentId !== studentId) continue;
    for (const attempt of row.quizAttempts ?? []) {
      const quiz = store.quizzes.find((q) => q.id === attempt.quizId);
      if (!quiz) continue;
      quiz.questionIds.forEach((qid, idx) => {
        const question = store.questions.find((q) => q.id === qid);
        if (!question) return;
        const chosen = attempt.answers[idx];
        if (chosen === undefined || chosen === question.correctIndex) return;
        if (byQuestion.has(qid)) return;
        byQuestion.set(
          qid,
          mistakeFromQuestion(question, chosen, quiz.title),
        );
      });
    }
  }
  return [...byQuestion.values()];
}

function mistakeFromQuestion(
  question: Question,
  wrongIndex: number,
  quizTitle: { si?: string; ta?: string; en?: string } | string,
): MistakeBankQuestion {
  const opts = question.options.slice(0, 4);
  while (opts.length < 4) opts.push({ en: "", si: "", ta: "" });
  const localizedOptions = {
    en: opts.map((o) => pickLocalized(o, "en")) as [
      string,
      string,
      string,
      string,
    ],
    si: opts.map((o) => pickLocalized(o, "si")) as [
      string,
      string,
      string,
      string,
    ],
    ta: opts.map((o) => pickLocalized(o, "ta")) as [
      string,
      string,
      string,
      string,
    ],
  };
  return {
    id: question.id,
    subject: question.subject,
    localizedSource: {
      en: pickLocalized(quizTitle, "en"),
      si: pickLocalized(quizTitle, "si"),
      ta: pickLocalized(quizTitle, "ta"),
    },
    localizedPrompt: {
      en: pickLocalized(question.prompt, "en"),
      si: pickLocalized(question.prompt, "si"),
      ta: pickLocalized(question.prompt, "ta"),
    },
    localizedWrongAnswer: {
      en: pickLocalized(question.options[wrongIndex] ?? {}, "en"),
      si: pickLocalized(question.options[wrongIndex] ?? {}, "si"),
      ta: pickLocalized(question.options[wrongIndex] ?? {}, "ta"),
    },
    localizedOptions,
    correctIndex: question.correctIndex,
    localizedExplanation: {
      en: pickLocalized(question.explanation, "en"),
      si: pickLocalized(question.explanation, "si"),
      ta: pickLocalized(question.explanation, "ta"),
    },
  };
}
