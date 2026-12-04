import type { AiyoLiveResult, AiyoLiveSession } from "@repo/contracts";
import { and, asc, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import {
  aiyoLiveQuestion,
  aiyoLiveResult,
  aiyoLiveScore,
  aiyoLiveSession,
  aiyoQuiz,
} from "../../db/schema/aiyoquiz";
import { AppError } from "../../lib/errors";

export function publicSession(
  row: typeof aiyoLiveSession.$inferSelect,
  quizTitle: string,
): AiyoLiveSession {
  return {
    id: row.id,
    quizId: row.quizId,
    quizTitle,
    joinCode: row.joinCode,
    status: row.status as AiyoLiveSession["status"],
    startedAt: row.startedAt,
    endedAt: row.endedAt,
    createdAt: row.createdAt,
  };
}

export function insertSession(
  d1: D1Database,
  values: typeof aiyoLiveSession.$inferInsert,
) {
  return createDb(d1).insert(aiyoLiveSession).values(values);
}

export async function lookupSessionByJoinCode(
  d1: D1Database,
  joinCode: string,
) {
  const [row] = await createDb(d1)
    .select({
      session: aiyoLiveSession,
      quizTitle: aiyoQuiz.title,
    })
    .from(aiyoLiveSession)
    .innerJoin(aiyoQuiz, eq(aiyoQuiz.id, aiyoLiveSession.quizId))
    .where(eq(aiyoLiveSession.joinCode, joinCode))
    .limit(1);
  return row ?? null;
}

export async function findSessionByJoinCode(d1: D1Database, joinCode: string) {
  const row = await lookupSessionByJoinCode(d1, joinCode);
  if (!row) {
    throw new AppError("AIYO_SESSION_NOT_FOUND", "Session was not found", 404);
  }
  return row;
}

export function listActiveSessionsForQuizzes(
  d1: D1Database,
  hostUserId: string,
  quizIds: string[],
) {
  if (!quizIds.length) return Promise.resolve([]);
  return createDb(d1)
    .select()
    .from(aiyoLiveSession)
    .where(
      and(
        eq(aiyoLiveSession.hostUserId, hostUserId),
        inArray(aiyoLiveSession.quizId, quizIds),
        ne(aiyoLiveSession.status, "ended"),
      ),
    )
    .orderBy(desc(aiyoLiveSession.createdAt));
}

export async function findOwnedSession(
  d1: D1Database,
  hostUserId: string,
  sessionId: string,
) {
  const [row] = await createDb(d1)
    .select({
      session: aiyoLiveSession,
      quizTitle: aiyoQuiz.title,
    })
    .from(aiyoLiveSession)
    .innerJoin(aiyoQuiz, eq(aiyoQuiz.id, aiyoLiveSession.quizId))
    .where(
      and(
        eq(aiyoLiveSession.id, sessionId),
        eq(aiyoLiveSession.hostUserId, hostUserId),
      ),
    )
    .limit(1);
  if (!row) {
    throw new AppError("AIYO_SESSION_NOT_FOUND", "Session was not found", 404);
  }
  return row;
}

export function updateSessionStatus(
  d1: D1Database,
  sessionId: string,
  values: Partial<typeof aiyoLiveSession.$inferInsert>,
) {
  return createDb(d1)
    .update(aiyoLiveSession)
    .set(values)
    .where(eq(aiyoLiveSession.id, sessionId));
}

export async function replaceSessionResults(
  d1: D1Database,
  sessionId: string,
  results: (typeof aiyoLiveResult.$inferInsert)[],
) {
  const db = createDb(d1);
  await db
    .delete(aiyoLiveResult)
    .where(eq(aiyoLiveResult.sessionId, sessionId));
  if (results.length) await db.insert(aiyoLiveResult).values(results);
}

export async function replaceSessionScores(
  d1: D1Database,
  sessionId: string,
  results: (typeof aiyoLiveScore.$inferInsert)[],
) {
  const db = createDb(d1);
  await db.delete(aiyoLiveScore).where(eq(aiyoLiveScore.sessionId, sessionId));
  if (results.length) await db.insert(aiyoLiveScore).values(results);
}

export async function replaceSessionQuestionReport(
  d1: D1Database,
  sessionId: string,
  rows: (typeof aiyoLiveQuestion.$inferInsert)[],
) {
  const db = createDb(d1);
  await db
    .delete(aiyoLiveQuestion)
    .where(eq(aiyoLiveQuestion.sessionId, sessionId));
  if (rows.length) await db.insert(aiyoLiveQuestion).values(rows);
}

function parseJsonArray<T>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function listSessionReportQuestions(
  d1: D1Database,
  sessionId: string,
) {
  const rows = await createDb(d1)
    .select()
    .from(aiyoLiveQuestion)
    .where(eq(aiyoLiveQuestion.sessionId, sessionId))
    .orderBy(asc(aiyoLiveQuestion.questionIndex));
  return rows.map((row) => ({
    index: row.questionIndex,
    kind:
      row.kind === "word_cloud" ? ("word_cloud" as const) : ("mcq" as const),
    prompt: row.prompt,
    options: parseJsonArray<string>(row.optionsJson),
    correctIndex: row.correctIndex,
    explanation: row.explanation ?? undefined,
    answered: row.answered,
    players: row.players,
    counts: parseJsonArray<number>(row.countsJson),
    words: parseJsonArray<{ text: string; count: number }>(row.wordsJson),
  }));
}

export async function listEndedSessionsForQuiz(
  d1: D1Database,
  hostUserId: string,
  quizId: string,
) {
  const db = createDb(d1);
  const sessions = await db
    .select()
    .from(aiyoLiveSession)
    .where(
      and(
        eq(aiyoLiveSession.quizId, quizId),
        eq(aiyoLiveSession.hostUserId, hostUserId),
        eq(aiyoLiveSession.status, "ended"),
      ),
    )
    .orderBy(desc(aiyoLiveSession.endedAt))
    .limit(30);
  if (!sessions.length) return [];
  const ids = sessions.map((row) => row.id);
  const [scores, results] = await Promise.all([
    db
      .select({
        sessionId: aiyoLiveScore.sessionId,
        total: sql<number>`count(*)`,
      })
      .from(aiyoLiveScore)
      .where(inArray(aiyoLiveScore.sessionId, ids))
      .groupBy(aiyoLiveScore.sessionId),
    db
      .select({
        sessionId: aiyoLiveResult.sessionId,
        total: sql<number>`count(*)`,
      })
      .from(aiyoLiveResult)
      .where(inArray(aiyoLiveResult.sessionId, ids))
      .groupBy(aiyoLiveResult.sessionId),
  ]);
  const counts = new Map<string, number>();
  for (const row of [...scores, ...results]) {
    counts.set(
      row.sessionId,
      (counts.get(row.sessionId) ?? 0) + Number(row.total),
    );
  }
  return sessions.map((row) => ({
    id: row.id,
    startedAt: row.startedAt,
    endedAt: row.endedAt,
    playerCount: counts.get(row.id) ?? 0,
  }));
}

export async function listSessionResults(
  d1: D1Database,
  sessionId: string,
): Promise<AiyoLiveResult[]> {
  const scores = await createDb(d1)
    .select()
    .from(aiyoLiveScore)
    .where(eq(aiyoLiveScore.sessionId, sessionId))
    .orderBy(desc(aiyoLiveScore.score), asc(aiyoLiveScore.answerMsTotal));
  if (scores.length) {
    return scores.map((row, index) => ({
      userId: row.playerKey,
      displayName: row.displayName,
      score: row.score,
      correctCount: row.correctCount,
      answerMsTotal: row.answerMsTotal,
      rank: index + 1,
    }));
  }
  const rows = await createDb(d1)
    .select()
    .from(aiyoLiveResult)
    .where(eq(aiyoLiveResult.sessionId, sessionId))
    .orderBy(desc(aiyoLiveResult.score), asc(aiyoLiveResult.answerMsTotal));
  return rows.map((row, index) => ({
    userId: row.userId,
    displayName: row.displayName,
    score: row.score,
    correctCount: row.correctCount,
    answerMsTotal: row.answerMsTotal,
    rank: index + 1,
  }));
}
