import type { PaginationRequest, SaveCourseQuizRequest } from "@repo/contracts";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { courseQuestion, courseQuiz } from "../../db/schema/courses";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";

type QuizRow = typeof courseQuiz.$inferSelect;
type QuestionRow = typeof courseQuestion.$inferSelect;

function parseRetries(raw: string) {
  if (raw === "unlimited") return "unlimited" as const;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : "unlimited";
}

function serializeRetries(value: SaveCourseQuizRequest["retriesAllowed"]) {
  return value === "unlimited" ? "unlimited" : String(value);
}

export function mapQuestion(row: QuestionRow) {
  let options: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.optionsJson);
    if (Array.isArray(parsed)) {
      options = parsed.filter((o): o is string => typeof o === "string");
    }
  } catch {
    options = [];
  }
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    quizId: row.quizId,
    prompt: row.prompt,
    options,
    correctIndex: row.correctIndex,
    explanation: row.explanation,
    subject: row.subject,
    grade: row.grade as 6 | 7 | 8 | 9 | 10 | 11,
    nieUnitId: row.nieUnitId,
    source: row.source,
    sourceRef: row.sourceRef,
    difficulty: row.difficulty,
    imageUrl: row.imageUrl,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function mapQuiz(row: QuizRow, questionIds: string[]) {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    courseId: row.courseId,
    unitId: row.unitId,
    title: row.title,
    subject: row.subject,
    grade: row.grade as (6 | 7 | 8 | 9 | 10 | 11) | null,
    questionIds,
    passMark: row.passMark,
    timeLimitMin: row.timeLimitMin,
    retriesAllowed: parseRetries(row.retriesAllowed),
    dueAt: row.dueAt,
    status: row.status as "draft" | "scheduled" | "published",
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function requireOwnedQuiz(
  env: Bindings,
  ownerUserId: string,
  quizId: string,
) {
  const [row] = await createDb(env.DB)
    .select()
    .from(courseQuiz)
    .where(eq(courseQuiz.id, quizId))
    .limit(1);
  if (!row) {
    throw new AppError("COURSE_QUIZ_NOT_FOUND", "Quiz not found", 404);
  }
  if (row.ownerUserId !== ownerUserId) {
    throw new AppError("FORBIDDEN", "You do not own this quiz", 403);
  }
  return row;
}

async function assertCourseLink(
  env: Bindings,
  ownerUserId: string,
  courseId: string | null | undefined,
) {
  if (courseId) {
    await requireOwnedCourse(env, ownerUserId, courseId);
  }
}

async function writeQuizQuestions(
  db: ReturnType<typeof createDb>,
  ownerUserId: string,
  quizId: string,
  questions: SaveCourseQuizRequest["questions"],
) {
  await db.delete(courseQuestion).where(eq(courseQuestion.quizId, quizId));
  const now = nowIso();
  const ids: string[] = [];
  for (const q of questions) {
    const id = q.id ?? crypto.randomUUID();
    ids.push(id);
    await db.insert(courseQuestion).values({
      id,
      ownerUserId,
      quizId,
      prompt: q.prompt.trim(),
      optionsJson: JSON.stringify(q.options),
      correctIndex: q.correctIndex,
      explanation: q.explanation ?? "",
      subject: q.subject.trim(),
      grade: q.grade,
      nieUnitId: q.nieUnitId ?? null,
      source: q.source ?? null,
      sourceRef: q.sourceRef ?? null,
      difficulty: q.difficulty ?? null,
      imageUrl: q.imageUrl ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }
  return ids;
}

export async function listOwnQuizzes(
  env: Bindings,
  ownerUserId: string,
  input: PaginationRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  const db = createDb(env.DB);
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseQuiz.updatedAt}, ${courseQuiz.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await db
    .select()
    .from(courseQuiz)
    .where(and(eq(courseQuiz.ownerUserId, ownerUserId), pageFilter))
    .orderBy(desc(courseQuiz.updatedAt), desc(courseQuiz.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const quizIds = page.map((r) => r.id);
  const questions =
    quizIds.length === 0
      ? []
      : await db
          .select({ quizId: courseQuestion.quizId, id: courseQuestion.id })
          .from(courseQuestion)
          .where(inArray(courseQuestion.quizId, quizIds));
  const idsByQuiz = new Map<string, string[]>();
  for (const q of questions) {
    if (!q.quizId) continue;
    const list = idsByQuiz.get(q.quizId) ?? [];
    list.push(q.id);
    idsByQuiz.set(q.quizId, list);
  }
  const last = page.at(-1);
  return {
    data: page.map((row) => mapQuiz(row, idsByQuiz.get(row.id) ?? [])),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.updatedAt, last.id)
          : null,
    },
  };
}

export async function saveQuiz(
  env: Bindings,
  ownerUserId: string,
  input: SaveCourseQuizRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await assertCourseLink(env, ownerUserId, input.courseId ?? null);
  const db = createDb(env.DB);
  const now = nowIso();
  const quizId = crypto.randomUUID();
  await db.insert(courseQuiz).values({
    id: quizId,
    ownerUserId,
    courseId: input.courseId ?? null,
    unitId: input.unitId ?? null,
    title: input.title.trim(),
    subject: input.subject ?? null,
    grade: input.grade ?? null,
    passMark: input.passMark,
    timeLimitMin: input.timeLimitMin ?? null,
    retriesAllowed: serializeRetries(input.retriesAllowed),
    dueAt: input.dueAt ?? null,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  });
  const questionIds = await writeQuizQuestions(
    db,
    ownerUserId,
    quizId,
    input.questions,
  );
  const [row] = await db
    .select()
    .from(courseQuiz)
    .where(eq(courseQuiz.id, quizId))
    .limit(1);
  return mapQuiz(row!, questionIds);
}

export async function updateQuiz(
  env: Bindings,
  ownerUserId: string,
  quizId: string,
  input: SaveCourseQuizRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedQuiz(env, ownerUserId, quizId);
  await assertCourseLink(env, ownerUserId, input.courseId ?? null);
  const db = createDb(env.DB);
  const now = nowIso();
  await db
    .update(courseQuiz)
    .set({
      courseId: input.courseId ?? null,
      unitId: input.unitId ?? null,
      title: input.title.trim(),
      subject: input.subject ?? null,
      grade: input.grade ?? null,
      passMark: input.passMark,
      timeLimitMin: input.timeLimitMin ?? null,
      retriesAllowed: serializeRetries(input.retriesAllowed),
      dueAt: input.dueAt ?? null,
      status: input.status,
      updatedAt: now,
    })
    .where(eq(courseQuiz.id, quizId));
  const questionIds = await writeQuizQuestions(
    db,
    ownerUserId,
    quizId,
    input.questions,
  );
  const [row] = await db
    .select()
    .from(courseQuiz)
    .where(eq(courseQuiz.id, quizId))
    .limit(1);
  return mapQuiz(row!, questionIds);
}

export async function deleteQuiz(
  env: Bindings,
  ownerUserId: string,
  quizId: string,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedQuiz(env, ownerUserId, quizId);
  const db = createDb(env.DB);
  await db.delete(courseQuestion).where(eq(courseQuestion.quizId, quizId));
  await db.delete(courseQuiz).where(eq(courseQuiz.id, quizId));
}

export async function getQuiz(
  env: Bindings,
  ownerUserId: string,
  quizId: string,
) {
  await requireActiveTeacher(env, ownerUserId);
  const row = await requireOwnedQuiz(env, ownerUserId, quizId);
  const db = createDb(env.DB);
  const questions = await db
    .select()
    .from(courseQuestion)
    .where(eq(courseQuestion.quizId, quizId))
    .orderBy(asc(courseQuestion.createdAt), asc(courseQuestion.id));
  const mapped = questions.map(mapQuestion);
  return {
    ...mapQuiz(
      row,
      mapped.map((q) => q.id),
    ),
    questions: mapped,
  };
}
