import {
  makeLocalized,
  pickLocalized,
  type Grade,
  type Localized,
  type PublishStatus,
  type Question,
  type Quiz,
} from "@/data/courses";

export interface ParsedQuizQuestion {
  prompt: Localized;
  options: Localized[];
  correctIndex: number;
  explanation: Localized;
  difficulty: 1 | 2 | 3;
}

export interface ParsedQuizPayload {
  title: Localized;
  subject: string;
  grade: Grade;
  passMark: number;
  status: PublishStatus;
  questions: ParsedQuizQuestion[];
}

export const SAMPLE_QUIZ_JSON = JSON.stringify(
  {
    title: "Grade 8 Science — States of Matter",
    subject: "Science",
    grade: 8,
    passMark: 2,
    status: "published",
    questions: [
      {
        prompt: "Which state of matter has a fixed volume but no fixed shape?",
        options: ["Solid", "Liquid", "Gas", "Plasma"],
        correctIndex: 1,
        explanation:
          "Liquids take the shape of their container while keeping a fixed volume.",
      },
      {
        prompt:
          "What process turns a liquid directly into a gas at its surface?",
        options: ["Condensation", "Freezing", "Evaporation", "Sublimation"],
        correctIndex: 2,
        explanation:
          "Evaporation happens at the surface of a liquid below its boiling point.",
      },
      {
        prompt: "In which state are particles packed closest together?",
        options: ["Gas", "Liquid", "Solid", "Vapor"],
        correctIndex: 2,
        explanation:
          "Particles in a solid are tightly packed in a fixed arrangement.",
      },
    ],
  },
  null,
  2,
);

function toLocalized(value: unknown): Localized | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? makeLocalized(trimmed) : null;
  }
  if (value && typeof value === "object") {
    const rec = value as Record<string, unknown>;
    const en = typeof rec.en === "string" ? rec.en.trim() : "";
    const si = typeof rec.si === "string" ? rec.si.trim() : en;
    const ta = typeof rec.ta === "string" ? rec.ta.trim() : en;
    if (en || si || ta) {
      return { en: en || si || ta, si: si || en || ta, ta: ta || en || si };
    }
  }
  return null;
}

function parseGrade(raw: unknown): Grade {
  const num = Number(raw);
  if (num >= 6 && num <= 11) return num as Grade;
  return 8;
}

function parseQuestion(
  raw: unknown,
  index: number,
): ParsedQuizQuestion | string {
  if (!raw || typeof raw !== "object") {
    return `Question ${index + 1} must be an object.`;
  }
  const q = raw as Record<string, unknown>;
  const prompt = toLocalized(q.prompt ?? q.question);
  if (!prompt)
    return `Question ${index + 1} is missing a "prompt" (or "question").`;

  if (!Array.isArray(q.options) || q.options.length < 2) {
    return `Question ${index + 1} must have at least 2 "options".`;
  }
  const options: Localized[] = [];
  for (let i = 0; i < q.options.length; i += 1) {
    const opt = toLocalized(q.options[i]);
    if (!opt) return `Question ${index + 1}, option ${i + 1} is empty.`;
    options.push(opt);
  }

  let correctIndex = Number(q.correctIndex);
  if (
    !Number.isInteger(correctIndex) ||
    correctIndex < 0 ||
    correctIndex >= options.length
  ) {
    if (typeof q.correctOption === "number") {
      correctIndex = q.correctOption - 1;
    } else if (typeof q.correctOption === "string") {
      const letterIdx = "ABCD".indexOf(q.correctOption.trim().toUpperCase());
      if (letterIdx >= 0) correctIndex = letterIdx;
    }
  }
  if (
    !Number.isInteger(correctIndex) ||
    correctIndex < 0 ||
    correctIndex >= options.length
  ) {
    return `Question ${index + 1} needs a valid "correctIndex" (0 to ${options.length - 1}).`;
  }

  const explanation =
    toLocalized(q.explanation) ??
    makeLocalized("Review the lesson notes for this topic.");
  const diff = q.difficulty === 1 || q.difficulty === 3 ? q.difficulty : 2;

  return { prompt, options, correctIndex, explanation, difficulty: diff };
}

export function parseQuizJsonInput(
  rawText: string,
): { ok: true; quizzes: ParsedQuizPayload[] } | { ok: false; error: string } {
  const trimmed = rawText.trim();
  if (!trimmed)
    return { ok: false, error: "Paste JSON or upload a .json file first." };

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
    return { ok: false, error: `Invalid JSON: ${msg}` };
  }

  const items = Array.isArray(parsed) ? parsed : [parsed];
  if (items.length === 0) {
    return { ok: false, error: "JSON array is empty." };
  }

  const quizzes: ParsedQuizPayload[] = [];
  for (let qi = 0; qi < items.length; qi += 1) {
    const item = items[qi];
    if (!item || typeof item !== "object") {
      return { ok: false, error: `Quiz #${qi + 1} must be a JSON object.` };
    }
    const rec = item as Record<string, unknown>;
    const title = toLocalized(rec.title);
    if (!title)
      return { ok: false, error: `Quiz #${qi + 1} is missing a "title".` };

    if (!Array.isArray(rec.questions) || rec.questions.length === 0) {
      return {
        ok: false,
        error: `Quiz #${qi + 1} must have a non-empty "questions" array.`,
      };
    }

    const questions: ParsedQuizQuestion[] = [];
    for (let i = 0; i < rec.questions.length; i += 1) {
      const q = parseQuestion(rec.questions[i], i);
      if (typeof q === "string") return { ok: false, error: q };
      questions.push(q);
    }

    const subject =
      typeof rec.subject === "string" && rec.subject.trim()
        ? rec.subject.trim()
        : "Science";
    const grade = parseGrade(rec.grade);
    const rawPass = Number(rec.passMark);
    const passMark =
      Number.isInteger(rawPass) && rawPass >= 1 && rawPass <= questions.length
        ? rawPass
        : Math.max(1, Math.ceil(questions.length * 0.6));
    const status: PublishStatus =
      rec.status === "draft" ? "draft" : "published";

    quizzes.push({ title, subject, grade, passMark, status, questions });
  }

  return { ok: true, quizzes };
}

export function exportQuizToJson(quiz: Quiz, questions: Question[]): string {
  return JSON.stringify(
    {
      title: pickLocalized(quiz.title, "en"),
      subject: quiz.subject,
      grade: quiz.grade,
      passMark: quiz.passMark,
      status: quiz.status,
      questions: questions.map((q) => ({
        prompt: pickLocalized(q.prompt, "en"),
        options: q.options.map((opt) => pickLocalized(opt, "en")),
        correctIndex: q.correctIndex,
        explanation: pickLocalized(q.explanation, "en"),
      })),
    },
    null,
    2,
  );
}

export function downloadQuizJson(quiz: Quiz, allQuestions: Question[]): void {
  const questions = quiz.questionIds
    .map((id) => allQuestions.find((q) => q.id === id))
    .filter((q): q is Question => Boolean(q));
  const json = exportQuizToJson(quiz, questions);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${quiz.id}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
