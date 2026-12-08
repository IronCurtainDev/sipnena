import {
  aiDayPackDraftSchema,
  type AiDayPackDraft,
  type ImportDayPackRequest,
  type ImportDayPackResult,
} from "@repo/contracts";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import {
  COURSE_AI_MODEL,
  dayPackSystemPrompt,
  dayPackUserPrompt,
  extractJsonObject,
} from "./courses.ai-import-prompt";
import { addLesson, addUnit, deleteUnit } from "./courses.curriculum";
import { requireOwnedCourse } from "./courses.guards";
import { deleteQuiz, saveQuiz } from "./courses.quizzes";

type AiRunResult = { response?: string } | string;
type CourseGrade = 6 | 7 | 8 | 9 | 10 | 11;

function chunkBody(body: string, heading: string) {
  const max = 8000;
  if (body.length <= max) {
    return [{ id: crypto.randomUUID(), type: "text" as const, heading, body }];
  }
  const parts: { id: string; type: "text"; heading?: string; body: string }[] =
    [];
  for (let i = 0; i < body.length; i += max) {
    parts.push({
      id: crypto.randomUUID(),
      type: "text",
      heading: i === 0 ? heading : undefined,
      body: body.slice(i, i + max),
    });
  }
  return parts;
}

function itemsForLesson(
  role: AiDayPackDraft["lessons"][number]["role"],
  title: string,
  body: string,
  markingSchemeText: string | null,
) {
  if (role === "homework") {
    return [
      {
        id: crypto.randomUUID(),
        type: "assignment" as const,
        instructions: body,
        maxScore: 10,
        submissionMode: "both" as const,
      },
    ];
  }
  if (role === "marking_scheme") {
    const items: Record<string, unknown>[] = [...chunkBody(body, title)];
    if (markingSchemeText) {
      items.push({
        id: crypto.randomUUID(),
        type: "teacherNote",
        body: markingSchemeText,
      });
    }
    return items;
  }
  return chunkBody(body, title);
}

async function runWorkersAi(
  env: Bindings,
  messages: { role: string; content: string }[],
): Promise<string> {
  if (!env.AI) {
    throw new AppError(
      "COURSE_AI_UNAVAILABLE",
      "Course AI is not configured on this Worker",
      503,
    );
  }
  const result = (await env.AI.run(COURSE_AI_MODEL, {
    messages,
    max_tokens: 4096,
  })) as AiRunResult;
  if (typeof result === "string") return result;
  if (result && typeof result.response === "string") return result.response;
  throw new AppError(
    "COURSE_AI_DRAFT_INVALID",
    "Course AI returned an empty response",
    422,
  );
}

export async function draftDayPackFromAi(
  env: Bindings,
  input: ImportDayPackRequest,
): Promise<AiDayPackDraft> {
  const messages = [
    { role: "system", content: dayPackSystemPrompt() },
    { role: "user", content: dayPackUserPrompt(input) },
  ];
  let raw = await runWorkersAi(env, messages);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return aiDayPackDraftSchema.parse(extractJsonObject(raw));
    } catch {
      if (attempt === 1) {
        throw new AppError(
          "COURSE_AI_DRAFT_INVALID",
          "Course AI draft was invalid. Try again or edit files.",
          422,
        );
      }
      raw = await runWorkersAi(env, [
        ...messages,
        { role: "assistant", content: raw.slice(0, 6000) },
        {
          role: "user",
          content:
            "Your previous reply was invalid JSON for the schema. Reply with corrected JSON only.",
        },
      ]);
    }
  }
  throw new AppError(
    "COURSE_AI_DRAFT_INVALID",
    "Course AI draft was invalid. Try again or edit files.",
    422,
  );
}

export async function importDayPack(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: ImportDayPackRequest,
): Promise<ImportDayPackResult> {
  const course = await requireOwnedCourse(env, ownerUserId, courseId);
  const draft = await draftDayPackFromAi(env, input);
  const markingText =
    input.documents.find((d) => d.role === "marking_scheme")?.text ?? null;
  const grade = course.grade as CourseGrade;
  const subject = course.subject;

  let quizId: string | null = null;
  let unitId: string | null = null;
  const lessonIds: string[] = [];

  try {
    const unit = await addUnit(env, ownerUserId, courseId, {
      title: draft.unitTitle.trim() || `Day ${input.dayNumber}`,
    });
    unitId = unit.id;

    if (draft.quiz && draft.quiz.questions.length > 0) {
      const quiz = await saveQuiz(env, ownerUserId, {
        title: draft.quiz.title,
        courseId,
        unitId,
        subject: draft.subject ?? subject,
        grade: (draft.grade ?? grade) as CourseGrade,
        passMark: draft.quiz.passMark,
        status: "draft",
        retriesAllowed: "unlimited",
        questions: draft.quiz.questions.map((q) => ({
          prompt: q.prompt,
          options: q.options,
          correctIndex: Math.min(
            Math.max(0, q.correctIndex),
            q.options.length - 1,
          ),
          explanation: q.explanation ?? "",
          subject: draft.subject ?? subject,
          grade: (draft.grade ?? grade) as CourseGrade,
          difficulty: q.difficulty ?? null,
          source: "ai-day-pack",
        })),
      });
      quizId = quiz.id;
    }

    const order = ["notes", "handout", "homework", "marking_scheme"] as const;
    const ordered = [...draft.lessons].sort(
      (a, b) => order.indexOf(a.role) - order.indexOf(b.role),
    );

    for (const lesson of ordered) {
      if (lesson.role === "marking_scheme") {
        const created = await addLesson(env, ownerUserId, courseId, {
          unitId,
          title: lesson.title,
          kind: quizId ? "quiz" : "reading",
          quizId,
          items: itemsForLesson(
            lesson.role,
            lesson.title,
            lesson.body,
            markingText,
          ),
        });
        lessonIds.push(created.id);
        continue;
      }
      const kind = lesson.role === "homework" ? "assignment" : "reading";
      const created = await addLesson(env, ownerUserId, courseId, {
        unitId,
        title: lesson.title,
        kind,
        items: itemsForLesson(lesson.role, lesson.title, lesson.body, null),
      });
      lessonIds.push(created.id);
    }

    if (lessonIds.length === 0) {
      throw new AppError(
        "COURSE_AI_DRAFT_INVALID",
        "Course AI draft produced no lessons",
        422,
      );
    }

    return { unitId, lessonIds, quizId };
  } catch (error) {
    if (unitId) {
      await deleteUnit(env, ownerUserId, courseId, unitId).catch(
        () => undefined,
      );
    }
    if (quizId) {
      await deleteQuiz(env, ownerUserId, quizId).catch(() => undefined);
    }
    throw error;
  }
}
