import {
  AIYO_SUBJECTS,
  createAiyoQuizRequestSchema,
  type CreateAiyoQuizRequest,
} from "@repo/contracts";

export const AIYO_SAMPLE_QUIZ_JSON = JSON.stringify(
  {
    title: "Grade 8 Science — Warm-up",
    grade: 8,
    subject: "Science",
    status: "ready",
    questions: [
      {
        prompt: "What is H2O commonly called?",
        options: ["Water", "Oxygen", "Salt", "Iron"],
        correctIndex: 0,
        explanation: "H2O is the chemical formula for water.",
      },
      {
        prompt: "Which planet is closest to the Sun?",
        options: ["Earth", "Mercury", "Mars"],
        correctIndex: 1,
      },
      {
        kind: "word_cloud",
        prompt: "Name one thing plants need to make food.",
      },
    ],
  },
  null,
  2,
);

export type AiyoJsonParseResult =
  { ok: true; quizzes: CreateAiyoQuizRequest[] } | { ok: false; error: string };

function normalizeSubject(raw: unknown): (typeof AIYO_SUBJECTS)[number] {
  if (typeof raw === "string") {
    const match = AIYO_SUBJECTS.find(
      (subject) => subject.toLowerCase() === raw.trim().toLowerCase(),
    );
    if (match) return match;
  }
  return "Other";
}

function normalizeOne(raw: unknown): CreateAiyoQuizRequest | string {
  if (!raw || typeof raw !== "object") return "Each quiz must be an object.";
  const row = raw as Record<string, unknown>;
  const candidate = {
    title: row.title ?? row.name,
    grade: row.grade,
    learnerGroup: row.learnerGroup === "adult" ? "adult" : "school",
    subject: normalizeSubject(row.subject),
    status: row.status === "draft" ? "draft" : "ready",
    questions: Array.isArray(row.questions)
      ? row.questions.map((question) => {
          if (!question || typeof question !== "object") {
            return { prompt: "" };
          }
          const q = question as Record<string, unknown>;
          const kind =
            q.kind === "word_cloud" || q.type === "word_cloud"
              ? "word_cloud"
              : "mcq";
          return {
            kind,
            prompt: q.prompt ?? q.question,
            options: kind === "word_cloud" ? undefined : q.options,
            correctIndex:
              kind === "word_cloud"
                ? undefined
                : (q.correctIndex ?? q.answerIndex ?? 0),
            explanation:
              typeof q.explanation === "string" ? q.explanation : undefined,
          };
        })
      : row.questions,
  };
  const parsed = createAiyoQuizRequestSchema.safeParse(candidate);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return issue
      ? `${issue.path.join(".") || "quiz"}: ${issue.message}`
      : "Invalid quiz JSON.";
  }
  return parsed.data;
}

/** Accepts one quiz object, `{ quizzes: [...] }`, or a bare array. */
export function parseAiyoQuizJson(raw: string): AiyoJsonParseResult {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, error: "JSON is not valid. Check commas and quotes." };
  }

  const list: unknown[] = Array.isArray(data)
    ? data
    : data &&
        typeof data === "object" &&
        Array.isArray((data as { quizzes?: unknown }).quizzes)
      ? (data as { quizzes: unknown[] }).quizzes
      : [data];

  if (!list.length) {
    return { ok: false, error: "Add at least one quiz in the JSON." };
  }

  const quizzes: CreateAiyoQuizRequest[] = [];
  for (let index = 0; index < list.length; index += 1) {
    const result = normalizeOne(list[index]);
    if (typeof result === "string") {
      return {
        ok: false,
        error: list.length > 1 ? `Quiz ${index + 1}: ${result}` : result,
      };
    }
    quizzes.push(result);
  }
  return { ok: true, quizzes };
}
