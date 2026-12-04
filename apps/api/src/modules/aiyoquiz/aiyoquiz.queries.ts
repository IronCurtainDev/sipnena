import type {
  AiyoQuestion,
  AiyoQuiz,
  AiyoQuizDetail,
  PaginationRequest,
} from "@repo/contracts";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import {
  aiyoLiveSession,
  aiyoQuestion,
  aiyoQuiz,
} from "../../db/schema/aiyoquiz";
import { decodeCursor, encodeCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";

export {
  findOwnedSession,
  findSessionByJoinCode,
  lookupSessionByJoinCode,
  insertSession,
  listEndedSessionsForQuiz,
  listSessionReportQuestions,
  listSessionResults,
  publicSession,
  replaceSessionResults,
  updateSessionStatus,
} from "./aiyoquiz.session-queries";

function parseOptions(raw: string): string[] {
  const parsed = JSON.parse(raw) as unknown;
  if (
    !Array.isArray(parsed) ||
    !parsed.every((item) => typeof item === "string")
  ) {
    throw new AppError(
      "INTERNAL_SERVER_ERROR",
      "Invalid question options",
      500,
    );
  }
  return parsed;
}

function publicQuiz(
  row: typeof aiyoQuiz.$inferSelect,
  questionCount: number,
): AiyoQuiz {
  return {
    id: row.id,
    title: row.title,
    grade: row.grade as AiyoQuiz["grade"],
    learnerGroup: row.learnerGroup === "adult" ? "adult" : "school",
    subject: row.subject as AiyoQuiz["subject"],
    status: row.status as AiyoQuiz["status"],
    joinCode: row.joinCode,
    questionCount,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function publicQuestion(row: typeof aiyoQuestion.$inferSelect): AiyoQuestion {
  const kind = row.kind === "word_cloud" ? "word_cloud" : "mcq";
  return {
    id: row.id,
    sortOrder: row.sortOrder,
    kind,
    prompt: row.prompt,
    options: kind === "word_cloud" ? [] : parseOptions(row.optionsJson),
    correctIndex: row.correctIndex,
    explanation: row.explanation ?? undefined,
    timeLimitSeconds: row.timeLimitSeconds,
    maxPoints: row.maxPoints,
    minPoints: row.minPoints,
    fasterAnswers: row.fasterAnswers,
  };
}

export async function listOwnQuizzes(
  d1: D1Database,
  ownerUserId: string,
  input: PaginationRequest & {
    grade?: number;
    learnerGroup?: string;
    subject?: string;
  },
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${aiyoQuiz.updatedAt}, ${aiyoQuiz.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const filters = [eq(aiyoQuiz.ownerUserId, ownerUserId), pageFilter];
  if (input.grade !== undefined) filters.push(eq(aiyoQuiz.grade, input.grade));
  if (input.learnerGroup) {
    filters.push(eq(aiyoQuiz.learnerGroup, input.learnerGroup));
  }
  if (input.subject) filters.push(eq(aiyoQuiz.subject, input.subject));

  const rows = await createDb(d1)
    .select()
    .from(aiyoQuiz)
    .where(and(...filters))
    .orderBy(desc(aiyoQuiz.updatedAt), desc(aiyoQuiz.id))
    .limit(input.limit + 1);

  const page = rows.slice(0, input.limit);
  const countRows = page.length
    ? await createDb(d1)
        .select({
          quizId: aiyoQuestion.quizId,
          count: sql<number>`count(*)`,
        })
        .from(aiyoQuestion)
        .where(
          inArray(
            aiyoQuestion.quizId,
            page.map((row) => row.id),
          ),
        )
        .groupBy(aiyoQuestion.quizId)
    : [];
  const countByQuiz = new Map(
    countRows.map((row) => [row.quizId, Number(row.count)]),
  );
  const data = page.map((row) => publicQuiz(row, countByQuiz.get(row.id) ?? 0));
  const last = data.at(-1);
  return {
    data,
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodeCursor({
              createdAt: last.updatedAt,
              id: last.id,
            })
          : null,
    },
  };
}

export async function getOwnQuizDetail(
  d1: D1Database,
  ownerUserId: string,
  quizId: string,
): Promise<AiyoQuizDetail> {
  const [row] = await createDb(d1)
    .select()
    .from(aiyoQuiz)
    .where(and(eq(aiyoQuiz.id, quizId), eq(aiyoQuiz.ownerUserId, ownerUserId)))
    .limit(1);
  if (!row)
    throw new AppError("AIYO_QUIZ_NOT_FOUND", "Quiz was not found", 404);
  const questions = await createDb(d1)
    .select()
    .from(aiyoQuestion)
    .where(eq(aiyoQuestion.quizId, quizId))
    .orderBy(asc(aiyoQuestion.sortOrder));
  return {
    ...publicQuiz(row, questions.length),
    questions: questions.map(publicQuestion),
  };
}

export async function findOwnedQuiz(
  d1: D1Database,
  ownerUserId: string,
  quizId: string,
) {
  const [row] = await createDb(d1)
    .select()
    .from(aiyoQuiz)
    .where(and(eq(aiyoQuiz.id, quizId), eq(aiyoQuiz.ownerUserId, ownerUserId)))
    .limit(1);
  if (!row)
    throw new AppError("AIYO_QUIZ_NOT_FOUND", "Quiz was not found", 404);
  return row;
}

export async function listQuestionsForQuiz(d1: D1Database, quizId: string) {
  const rows = await createDb(d1)
    .select()
    .from(aiyoQuestion)
    .where(eq(aiyoQuestion.quizId, quizId))
    .orderBy(asc(aiyoQuestion.sortOrder));
  return rows.map(publicQuestion);
}

export function insertQuiz(
  d1: D1Database,
  values: typeof aiyoQuiz.$inferInsert,
) {
  return createDb(d1).insert(aiyoQuiz).values(values);
}

export function insertQuestions(
  d1: D1Database,
  values: (typeof aiyoQuestion.$inferInsert)[],
) {
  if (!values.length) return Promise.resolve();
  return createDb(d1).insert(aiyoQuestion).values(values);
}

export async function replaceQuestions(
  d1: D1Database,
  quizId: string,
  values: (typeof aiyoQuestion.$inferInsert)[],
) {
  const db = createDb(d1);
  await db.delete(aiyoQuestion).where(eq(aiyoQuestion.quizId, quizId));
  if (values.length) await db.insert(aiyoQuestion).values(values);
}

export function updateQuiz(
  d1: D1Database,
  quizId: string,
  values: Partial<typeof aiyoQuiz.$inferInsert>,
) {
  return createDb(d1)
    .update(aiyoQuiz)
    .set(values)
    .where(eq(aiyoQuiz.id, quizId));
}

export async function deleteOwnQuiz(
  d1: D1Database,
  ownerUserId: string,
  quizId: string,
) {
  await findOwnedQuiz(d1, ownerUserId, quizId);
  const db = createDb(d1);
  // Remove sessions owned with this quiz first because aiyo_live_session uses ON DELETE RESTRICT.
  await db.delete(aiyoLiveSession).where(eq(aiyoLiveSession.quizId, quizId));
  await db.delete(aiyoQuiz).where(eq(aiyoQuiz.id, quizId));
}
