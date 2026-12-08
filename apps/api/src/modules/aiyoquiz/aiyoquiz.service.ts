import type {
  AiyoQuestionInput,
  CreateAiyoQuizRequest,
  UpdateAiyoQuizRequest,
} from "@repo/contracts";
import type { IssuedPlayer } from "../../durable-objects/aiyo-quiz-room";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import {
  deleteOwnQuiz,
  findOwnedQuiz,
  findSessionByJoinCode,
  getOwnQuizDetail,
  insertQuestions,
  insertQuiz,
  insertSession,
  listQuestionsForQuiz,
  lookupSessionByJoinCode,
  publicSession,
  replaceQuestions,
  updateQuiz,
  updateSessionStatus,
} from "./aiyoquiz.queries";

const JOIN_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function nowIso() {
  return new Date().toISOString();
}

function mapQuestionRows(quizId: string, questions: AiyoQuestionInput[]) {
  return questions.map((question, index) => {
    const kind = question.kind === "word_cloud" ? "word_cloud" : "mcq";
    return {
      id: crypto.randomUUID(),
      quizId,
      sortOrder: index,
      kind,
      prompt: question.prompt,
      optionsJson:
        kind === "word_cloud" ? "[]" : JSON.stringify(question.options ?? []),
      correctIndex: kind === "word_cloud" ? 0 : (question.correctIndex ?? 0),
      explanation: question.explanation ?? null,
      timeLimitSeconds: question.timeLimitSeconds ?? 30,
      maxPoints: question.maxPoints ?? 100,
      minPoints: Math.min(question.minPoints ?? 50, question.maxPoints ?? 100),
      fasterAnswers: question.fasterAnswers !== false,
    };
  });
}

export function generateJoinCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(
    bytes,
    (byte) => JOIN_ALPHABET[byte % JOIN_ALPHABET.length],
  ).join("");
}

export async function createQuiz(
  env: Bindings,
  ownerUserId: string,
  input: CreateAiyoQuizRequest,
) {
  const id = crypto.randomUUID();
  const now = nowIso();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      await insertQuiz(env.DB, {
        id,
        ownerUserId,
        title: input.title,
        grade: input.grade,
        learnerGroup: input.learnerGroup,
        subject: input.subject,
        status: input.status,
        joinCode: generateJoinCode(),
        createdAt: now,
        updatedAt: now,
      });
      break;
    } catch (err) {
      if (attempt === 7) throw err;
    }
  }
  await insertQuestions(env.DB, mapQuestionRows(id, input.questions));
  return getOwnQuizDetail(env.DB, ownerUserId, id);
}

export async function updateOwnQuiz(
  env: Bindings,
  ownerUserId: string,
  quizId: string,
  input: UpdateAiyoQuizRequest,
) {
  await findOwnedQuiz(env.DB, ownerUserId, quizId);
  const patch: {
    title?: string;
    grade?: number;
    learnerGroup?: string;
    subject?: string;
    status?: string;
    updatedAt: string;
  } = { updatedAt: nowIso() };
  if (input.title !== undefined) patch.title = input.title;
  if (input.grade !== undefined) patch.grade = input.grade;
  if (input.learnerGroup !== undefined) patch.learnerGroup = input.learnerGroup;
  if (input.subject !== undefined) patch.subject = input.subject;
  if (input.status !== undefined) patch.status = input.status;
  await updateQuiz(env.DB, quizId, patch);
  if (input.questions) {
    await replaceQuestions(
      env.DB,
      quizId,
      mapQuestionRows(quizId, input.questions),
    );
  }
  return getOwnQuizDetail(env.DB, ownerUserId, quizId);
}

export async function removeOwnQuiz(
  env: Bindings,
  ownerUserId: string,
  quizId: string,
) {
  await deleteOwnQuiz(env.DB, ownerUserId, quizId);
}

export async function startLiveSession(
  env: Bindings,
  hostUserId: string,
  quizId: string,
) {
  const quiz = await findOwnedQuiz(env.DB, hostUserId, quizId);
  if (quiz.status !== "ready") {
    throw new AppError(
      "AIYO_QUIZ_NOT_READY",
      "Publish the quiz as ready before hosting",
      400,
    );
  }
  const questions = await listQuestionsForQuiz(env.DB, quizId);
  if (!questions.length) {
    throw new AppError(
      "AIYO_QUIZ_NOT_READY",
      "Quiz needs at least one question",
      400,
    );
  }

  const joinCode = quiz.joinCode;
  const open = await lookupSessionByJoinCode(env.DB, joinCode);
  if (open && open.session.status !== "ended") {
    return publicSession(open.session, quiz.title);
  }
  if (open) {
    await updateSessionStatus(env.DB, open.session.id, {
      joinCode: `ended-${open.session.id}`,
    });
  }
  const sessionId = crypto.randomUUID();
  await insertSession(env.DB, {
    id: sessionId,
    quizId,
    hostUserId,
    joinCode,
    status: "lobby",
    startedAt: null,
    endedAt: null,
    createdAt: nowIso(),
  });

  if (!env.AIYO_QUIZ_ROOM) {
    throw new AppError(
      "CONFIGURATION_INVALID",
      "Live quiz rooms are not configured",
      503,
    );
  }
  const room = env.AIYO_QUIZ_ROOM.getByName(joinCode) as DurableObjectStub & {
    initialize(input: {
      sessionId: string;
      quizId: string;
      quizTitle: string;
      hostUserId: string;
      joinCode: string;
      questions: typeof questions;
      questionSeconds: number;
    }): Promise<void>;
  };
  await room.initialize({
    sessionId,
    quizId,
    quizTitle: quiz.title,
    hostUserId,
    joinCode,
    questions,
    questionSeconds: 30,
  });

  return publicSession(
    {
      id: sessionId,
      quizId,
      hostUserId,
      joinCode,
      status: "lobby",
      startedAt: null,
      endedAt: null,
      createdAt: nowIso(),
    },
    quiz.title,
  );
}

export async function getLobbyByCode(env: Bindings, joinCode: string) {
  const row = await findSessionByJoinCode(env.DB, joinCode);
  if (row.session.status === "ended") {
    throw new AppError("AIYO_SESSION_ENDED", "This live quiz has ended", 409);
  }
  return publicSession(row.session, row.quizTitle);
}

export async function joinStudent(
  env: Bindings,
  joinCode: string,
  profileName: string,
  avatar?: string,
) {
  const displayName = profileName.replace(/\s+/g, " ").trim().slice(0, 24);
  if (!displayName) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Set your name in Student profile before joining",
      400,
    );
  }
  const row = await findSessionByJoinCode(env.DB, joinCode);
  if (row.session.status === "ended") {
    throw new AppError("AIYO_SESSION_ENDED", "This live quiz has ended", 409);
  }
  if (!env.AIYO_QUIZ_ROOM) {
    throw new AppError(
      "CONFIGURATION_INVALID",
      "Live quiz rooms are not configured",
      503,
    );
  }
  const room = env.AIYO_QUIZ_ROOM.getByName(joinCode) as DurableObjectStub & {
    issuePlayer(input: {
      displayName?: string;
      avatar?: string;
    }): Promise<IssuedPlayer>;
  };
  const issued = await room.issuePlayer({ displayName, avatar });
  if (!issued.ok) {
    if (issued.reason === "full") {
      throw new AppError("AIYO_ROOM_FULL", "This quiz is full", 409);
    }
    if (issued.reason === "ended") {
      throw new AppError("AIYO_SESSION_ENDED", "This live quiz has ended", 409);
    }
    if (issued.reason === "name") {
      throw new AppError(
        "VALIDATION_ERROR",
        "Set your name in Student profile before joining",
        400,
      );
    }
    throw new AppError("AIYO_SESSION_NOT_FOUND", "Session was not found", 404);
  }
  return {
    joinCode,
    quizTitle: row.quizTitle,
    displayName: issued.displayName,
    playerKey: issued.playerKey,
  };
}
