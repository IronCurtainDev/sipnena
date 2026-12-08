import type { CourseProgress, StudentEnrollmentItem } from "@repo/contracts";
import { formatSubject } from "@/lib/i18n-common";
import type { MistakeBankQuestion, QuizHistoryItem } from "./mock-data";

type QuizAttemptBlob = {
  quizId?: string;
  score?: number;
  total?: number;
  at?: string;
  results?: Array<{
    questionId: string;
    selected: number;
    correctIndex: number;
    isCorrect: boolean;
    prompt: string;
    options: string[];
    explanation: string;
  }>;
};

function parseAttempt(raw: Record<string, unknown>): QuizAttemptBlob | null {
  if (typeof raw.quizId !== "string") return null;
  return {
    quizId: raw.quizId,
    score: typeof raw.score === "number" ? raw.score : undefined,
    total: typeof raw.total === "number" ? raw.total : undefined,
    at: typeof raw.at === "string" ? raw.at : undefined,
    results: Array.isArray(raw.results)
      ? (raw.results as QuizAttemptBlob["results"])
      : undefined,
  };
}

function formatAttemptDate(iso: string): string {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function subjectForCourse(
  courseId: string,
  enrollments: StudentEnrollmentItem[],
): string {
  const match = enrollments.find((e) => e.courseId === courseId);
  return match ? formatSubject("en", match.course.subject) : "general";
}

export function buildQuizHistoryFromProgress(
  rows: CourseProgress[],
  enrollments: StudentEnrollmentItem[],
): QuizHistoryItem[] {
  const items: QuizHistoryItem[] = [];
  for (const row of rows) {
    const subject = subjectForCourse(row.courseId, enrollments);
    for (const raw of row.quizAttempts) {
      const attempt = parseAttempt(raw);
      if (!attempt?.quizId || attempt.score === undefined) continue;
      const total = attempt.total ?? Math.max(attempt.score, 1);
      const pct = total > 0 ? Math.round((attempt.score / total) * 100) : 0;
      const trend =
        pct >= 70 ? (pct >= 85 ? "Strong" : "Improving") : "Needs review";
      items.push({
        id: `${row.lessonId}-${attempt.quizId}-${attempt.at ?? row.updatedAt}`,
        date: formatAttemptDate(attempt.at ?? row.updatedAt),
        subject,
        title: "Quiz attempt",
        score: `${attempt.score}/${total}`,
        pct,
        trend,
      });
    }
  }
  return items.sort((a, b) => b.id.localeCompare(a.id));
}

export function buildMistakeBankFromProgress(
  rows: CourseProgress[],
): MistakeBankQuestion[] {
  const byQuestion = new Map<string, MistakeBankQuestion>();
  for (const row of rows) {
    for (const raw of row.quizAttempts) {
      const attempt = parseAttempt(raw);
      if (!attempt?.results?.length) continue;
      for (const result of attempt.results) {
        if (result.isCorrect || byQuestion.has(result.questionId)) continue;
        const opts = result.options.slice(0, 4);
        while (opts.length < 4) opts.push("");
        const wrongIndex = result.selected >= 0 ? result.selected : 0;
        byQuestion.set(result.questionId, {
          id: result.questionId,
          subject: "general",
          source: "Quiz",
          prompt: result.prompt,
          wrongAnswer: result.options[wrongIndex] ?? "",
          options: opts as [string, string, string, string],
          correctIndex: result.correctIndex,
          explanation: result.explanation,
        });
      }
    }
  }
  return [...byQuestion.values()];
}
