import { pickLocalized, type Question } from "@/data/courses";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { QuizQuestion } from "./types";

const LETTERS = ["A", "B", "C", "D"] as const;

export function buildPlayableQuestions(
  sourceQuestions: Question[],
  lang: AppLanguage,
): QuizQuestion[] {
  return sourceQuestions.map((q, idx) => ({
    id: idx + 1,
    questionNumber: idx + 1,
    totalQuestions: sourceQuestions.length,
    gradeBadge: formatGrade(lang, q.grade),
    subjectBadge: formatSubject(lang, q.subject),
    title: pickLocalized(q.prompt, lang),
    diagramType: "plane_reflection" as const,
    showDiagram: false,
    options: q.options.slice(0, 4).map((opt, oIdx) => ({
      id: LETTERS[oIdx] ?? "A",
      text: pickLocalized(opt, lang),
      isCorrect: oIdx === q.correctIndex,
    })),
    explanation: {
      title: "Explanation",
      body: pickLocalized(q.explanation, lang),
    },
  }));
}
