import {
  pickLocalized,
  type CourseStoreState,
  type Question,
} from "@/data/courses";
import type { MistakeBankQuestion, QuizHistoryItem } from "./mock-data";

function formatAttemptDate(iso: string): string {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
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
        pct >= 70 ? (pct >= 85 ? "Strong" : "Improving") : "Needs review";
      const quizTitle = quiz ? pickLocalized(quiz.title) : "Quiz";
      items.push({
        id: `${row.lessonId}-${attempt.quizId}-${attempt.at}`,
        date: formatAttemptDate(attempt.at),
        subject: quiz?.subject ?? "general",
        title: quizTitle,
        score: `${attempt.score}/${attempt.total}`,
        pct,
        trend,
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
        byQuestion.set(qid, mistakeFromQuestion(question, chosen, quiz.title));
      });
    }
  }
  return [...byQuestion.values()];
}

function mistakeFromQuestion(
  question: Question,
  wrongIndex: number,
  quizTitle: string,
): MistakeBankQuestion {
  const opts = question.options.slice(0, 4);
  while (opts.length < 4) opts.push("");
  const optionTexts = opts.map((o) => pickLocalized(o)) as [
    string,
    string,
    string,
    string,
  ];
  return {
    id: question.id,
    subject: question.subject,
    source: pickLocalized(quizTitle),
    prompt: pickLocalized(question.prompt),
    wrongAnswer: pickLocalized(question.options[wrongIndex]),
    options: optionTexts,
    correctIndex: question.correctIndex,
    explanation: pickLocalized(question.explanation),
  };
}
