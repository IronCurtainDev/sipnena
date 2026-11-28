import type { AiyoQuestionInput } from "@repo/contracts";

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

function clampScore(question: DraftQuestion) {
  const maxPoints = Math.min(1000, Math.max(1, question.maxPoints || 100));
  const minPoints = Math.min(maxPoints, Math.max(0, question.minPoints || 0));
  const timeLimitSeconds = Math.min(
    180,
    Math.max(5, question.timeLimitSeconds || 30),
  );
  return { maxPoints, minPoints, timeLimitSeconds };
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
  const options = question.options
    .map((option) => option.trim())
    .filter(Boolean);
  if (options.length < 2) return null;
  return {
    kind: "mcq",
    prompt,
    options,
    correctIndex: Math.min(question.correctIndex, options.length - 1),
    explanation: question.explanation.trim() || undefined,
    fasterAnswers: question.fasterAnswers,
    ...scores,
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
