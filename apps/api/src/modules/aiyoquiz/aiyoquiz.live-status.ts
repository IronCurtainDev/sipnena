import type {
  AiyoLiveSummary,
  AiyoQuiz,
  PaginationRequest,
} from "@repo/contracts";
import type { RoomSummary } from "../../durable-objects/aiyo-quiz-room";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import {
  findOwnedSession,
  findSessionByJoinCode,
  listOwnQuizzes,
  publicSession,
  updateSessionStatus,
} from "./aiyoquiz.queries";
import { listActiveSessionsForQuizzes } from "./aiyoquiz.session-queries";

type SummaryRoomStub = DurableObjectStub & {
  summary(): Promise<RoomSummary | null>;
  forceEnd(): Promise<void>;
};

async function readRoomSummary(
  env: Bindings,
  joinCode: string,
): Promise<RoomSummary | null> {
  if (!env.AIYO_QUIZ_ROOM) return null;
  try {
    const room = env.AIYO_QUIZ_ROOM.getByName(joinCode) as SummaryRoomStub;
    return await room.summary();
  } catch {
    return null;
  }
}

export async function listQuizzesWithLiveStatus(
  env: Bindings,
  ownerUserId: string,
  input: PaginationRequest & {
    grade?: number;
    learnerGroup?: string;
    subject?: string;
  },
) {
  const list = await listOwnQuizzes(env.DB, ownerUserId, input);
  const sessions = await listActiveSessionsForQuizzes(
    env.DB,
    ownerUserId,
    list.data.map((quiz) => quiz.id),
  );
  const activeByQuiz = new Map<string, (typeof sessions)[number]>();
  for (const session of sessions) {
    if (!activeByQuiz.has(session.quizId)) {
      activeByQuiz.set(session.quizId, session);
    }
  }

  const enriched: AiyoQuiz[] = await Promise.all(
    list.data.map(async (quiz) => {
      const session = activeByQuiz.get(quiz.id);
      if (!session) return { ...quiz, liveSession: null };
      const summary = await readRoomSummary(env, session.joinCode);
      const status = session.status === "live" ? "live" : "lobby";
      const liveSession: AiyoLiveSummary = summary
        ? {
            sessionId: summary.sessionId,
            status,
            phase: summary.phase,
            playerCount: summary.playerCount,
            questionIndex: summary.questionIndex,
            questionTotal: summary.questionTotal,
          }
        : {
            sessionId: session.id,
            status,
            phase: status === "live" ? "question" : "lobby",
            playerCount: 0,
            questionIndex: -1,
            questionTotal: quiz.questionCount,
          };
      return { ...quiz, liveSession };
    }),
  );

  return { data: enriched, meta: list.meta };
}

export async function getGuestJoinInfo(env: Bindings, joinCode: string) {
  const row = await findSessionByJoinCode(env.DB, joinCode);
  if (row.session.status === "ended") {
    throw new AppError("AIYO_SESSION_ENDED", "This live quiz has ended", 409);
  }
  const summary = await readRoomSummary(env, joinCode);
  const status: "lobby" | "live" =
    row.session.status === "live" ? "live" : "lobby";
  return {
    joinCode,
    quizTitle: row.quizTitle,
    status,
    phase: summary?.phase ?? (status === "live" ? "question" : "lobby"),
    playerCount: summary?.playerCount ?? 0,
  };
}

export async function endLiveSession(
  env: Bindings,
  hostUserId: string,
  sessionId: string,
) {
  const row = await findOwnedSession(env.DB, hostUserId, sessionId);
  if (row.session.status === "ended") {
    return publicSession(row.session, row.quizTitle);
  }
  if (env.AIYO_QUIZ_ROOM) {
    try {
      const room = env.AIYO_QUIZ_ROOM.getByName(
        row.session.joinCode,
      ) as SummaryRoomStub;
      await room.forceEnd();
    } catch {
      /* fall through to D1 update */
    }
  }
  const endedAt = new Date().toISOString();
  await updateSessionStatus(env.DB, sessionId, {
    status: "ended",
    endedAt,
  });
  return publicSession(
    { ...row.session, status: "ended", endedAt },
    row.quizTitle,
  );
}
