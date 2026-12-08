import type { StudentPlayQuiz } from "@repo/contracts";
import { pickLocalized, type Question } from "@/data/courses";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { QuizQuestion } from "./types";

const LETTERS = ["A", "B", "C", "D"] as const;

function basePlayableQuestion(
  idx: number,
  total: number,
  title: string,
  subject: string,
  grade: number,
  options: string[],
): QuizQuestion {
  return {
    id: idx + 1,
    questionNumber: idx + 1,
    totalQuestions: total,
    gradeBadge: formatGrade("en", grade),
    subjectBadge: formatSubject("en", subject),
    title,
    diagramType: "plane_reflection",
    showDiagram: false,
    options: options.slice(0, 4).map((text, oIdx) => ({
      id: LETTERS[oIdx] ?? "A",
      text,
    })),
    explanation: { title: "Explanation", body: "" },
  };
}

type ApiPlayQuestion = StudentPlayQuiz["questions"][number];

export function buildPlayableQuestionsFromApi(
  questions: ApiPlayQuestion[],
): QuizQuestion[] {
  return questions.map((q, idx) =>
    basePlayableQuestion(
      idx,
      questions.length,
      q.prompt,
      q.subject,
      q.grade,
      q.options,
    ),
  );
}

export function buildPlayableQuestions(
  sourceQuestions: Question[],
): QuizQuestion[] {
  return sourceQuestions.map((q, idx) => ({
    id: idx + 1,
    questionNumber: idx + 1,
    totalQuestions: sourceQuestions.length,
    gradeBadge: formatGrade("en", q.grade),
    subjectBadge: formatSubject("en", q.subject),
    title: pickLocalized(q.prompt),
    diagramType: "plane_reflection" as const,
    showDiagram: false,
    options: q.options.slice(0, 4).map((opt, oIdx) => ({
      id: LETTERS[oIdx] ?? "A",
      text: pickLocalized(opt),
      isCorrect: oIdx === q.correctIndex,
    })),
    explanation: {
      title: "Explanation",
      body: pickLocalized(q.explanation),
    },
  }));
}
