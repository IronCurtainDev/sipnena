import type {
  AiyoGrade,
  AiyoLearnerGroup,
  AiyoQuestionInput,
  AiyoQuizDetail,
} from "@repo/contracts";
import type { AiyoSubject } from "./types";

export const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export type DraftQuestion = {
  kind: "mcq" | "word_cloud";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  timeLimitSeconds: number;
  maxPoints: number;
  minPoints: number;
  fasterAnswers: boolean;
};

export type SlidePick =
  { kind: "question"; index: number } | { kind: "board"; after: number };

export type QuizDraft = {
  title: string;
  grade: AiyoGrade;
  learnerGroup: AiyoLearnerGroup;
  subject: AiyoSubject;
  status: "draft" | "ready";
  questions: AiyoQuestionInput[];
};

const DEFAULTS = {
  timeLimitSeconds: 30,
  maxPoints: 100,
  minPoints: 50,
  fasterAnswers: true,
};

export function blankQuestion(
  kind: DraftQuestion["kind"] = "mcq",
): DraftQuestion {
  return {
    kind,
    prompt: "",
    options: kind === "mcq" ? ["", ""] : [],
    correctIndex: 0,
    explanation: "",
    ...DEFAULTS,
  };
}

export function fromDetailQuestion(
  question: AiyoQuizDetail["questions"][number],
): DraftQuestion {
  return {
    kind: question.kind === "word_cloud" ? "word_cloud" : "mcq",
    prompt: question.prompt,
    options: question.kind === "word_cloud" ? [] : [...question.options],
    correctIndex: question.correctIndex,
    explanation: question.explanation ?? "",
    timeLimitSeconds: question.timeLimitSeconds,
    maxPoints: question.maxPoints,
    minPoints: question.minPoints,
    fasterAnswers: question.fasterAnswers,
  };
}

export function duplicateDraftQuestion(question: DraftQuestion): DraftQuestion {
  return {
    ...question,
    options: [...question.options],
  };
}

export function moveArrayItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}

function clampScore(question: DraftQuestion) {
  const maxPoints = Math.min(1000, Math.max(1, question.maxPoints || 100));
  const minPoints = Math.min(maxPoints, Math.max(0, question.minPoints || 0));
  const timeLimitSeconds = Math.min(
    180,
    Math.max(5, question.timeLimitSeconds || 30),
  );
  return { maxPoints, minPoints, timeLimitSeconds };
}

export function findQuestionIssue(
  question: DraftQuestion,
  index: number,
): string | null {
  const slideLabel = `Slide ${index + 1}`;
  if (!question.prompt.trim()) {
    return `${slideLabel}: Add a question prompt.`;
  }
  if (question.kind === "word_cloud") return null;
  const nonEmptyCount = question.options.filter((opt) => opt.trim()).length;
  if (nonEmptyCount < 2) {
    return `${slideLabel}: Add at least 2 answer options.`;
  }
  if (!question.options[question.correctIndex]?.trim()) {
    return `${slideLabel}: The selected correct answer option cannot be empty.`;
  }
  return null;
}

export function isQuestionIncomplete(question: DraftQuestion): boolean {
  return findQuestionIssue(question, 0) !== null;
}

export function toQuestionInput(
  question: DraftQuestion,
): AiyoQuestionInput | null {
  const prompt = question.prompt.trim();
  if (!prompt) return null;
  const scores = clampScore(question);
  if (question.kind === "word_cloud") {
    return {
      kind: "word_cloud",
      prompt,
      fasterAnswers: false,
      ...scores,
    };
  }
  const kept = question.options
    .map((option, index) => ({
      text: option.trim(),
      isCorrect: index === question.correctIndex,
    }))
    .filter((item) => item.text.length > 0);
  if (kept.length < 2) return null;
  const mappedCorrect = kept.findIndex((item) => item.isCorrect);
  if (mappedCorrect < 0) return null;
  return {
    kind: "mcq",
    prompt,
    options: kept.map((item) => item.text),
    correctIndex: mappedCorrect,
    explanation: question.explanation.trim() || undefined,
    fasterAnswers: question.fasterAnswers,
    ...scores,
  };
}

export function validateQuizDraft(input: {
  title: string;
  grade: AiyoGrade;
  learnerGroup: AiyoLearnerGroup;
  subject: AiyoSubject;
  status: "draft" | "ready";
  questions: DraftQuestion[];
  fallbackUntitled: boolean;
}):
  | { ok: true; draft: QuizDraft; titled: string }
  | { ok: false; message: string; slideIndex?: number } {
  const titled =
    input.title.trim() || (input.fallbackUntitled ? "Untitled quiz" : "");
  if (!titled) {
    return { ok: false, message: "Add a quiz title before saving." };
  }
  for (let index = 0; index < input.questions.length; index += 1) {
    const issue = findQuestionIssue(input.questions[index]!, index);
    if (issue) return { ok: false, message: issue, slideIndex: index };
  }
  const cleaned = input.questions
    .map(toQuestionInput)
    .filter((question): question is AiyoQuestionInput => question !== null);
  if (!cleaned.length) {
    return { ok: false, message: "Add at least one complete question." };
  }
  return {
    ok: true,
    titled,
    draft: {
      title: titled,
      grade: input.grade,
      learnerGroup: input.learnerGroup,
      subject: input.subject,
      status: input.status,
      questions: cleaned,
    },
  };
}

export function previewPrompt(question: DraftQuestion) {
  const text = question.prompt.trim();
  if (!text) return "Empty slide";
  return text.length > 48 ? `${text.slice(0, 48)}…` : text;
}

export function samePick(a: SlidePick, b: SlidePick) {
  if (a.kind === "question" && b.kind === "question")
    return a.index === b.index;
  if (a.kind === "board" && b.kind === "board") return a.after === b.after;
  return false;
}
