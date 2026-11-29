import type { RoomSummary } from "./aiyo-quiz-room-types";
import { questionScoreRule } from "./aiyo-quiz-score";
import {
  answerCounts,
  leaderboard,
  playerSlots,
  questionKind,
  scoreAnswer,
  wordCloud,
  type RoomState,
} from "./aiyo-quiz-scoring";

export function roomSummary(state: RoomState): RoomSummary | null {
  if (!state.sessionId || state.phase === "ended") return null;
  return {
    sessionId: state.sessionId,
    phase: state.phase,
    playerCount: playerSlots(state),
    questionIndex: state.questionIndex,
    questionTotal: state.questions.length,
  };
}

export function lobbyPayload(state: RoomState) {
  return {
    type: "lobby" as const,
    quizTitle: state.quizTitle,
    joinCode: state.joinCode,
    total: state.questions.length,
    players: Object.values(state.players).map((player) => ({
      userId: player.userId,
      displayName: player.displayName,
      avatar: player.avatar,
    })),
  };
}

export function questionPayload(state: RoomState, userId?: string) {
  const question = state.questions[state.questionIndex];
  if (!question || state.questionStartedAt === null) return null;
  const kind = questionKind(question);
  const opensAt = state.questionStartedAt;
  const endsAt = opensAt + state.questionSeconds * 1000;
  const answer = userId ? state.answers[userId] : undefined;
  return {
    type: "question" as const,
    index: state.questionIndex,
    total: state.questions.length,
    kind,
    prompt: question.prompt,
    options: kind === "mcq" ? question.options : [],
    opensAt,
    endsAt,
    serverNow: Date.now(),
    fasterAnswers: kind === "mcq" && questionScoreRule(question).fasterAnswers,
    submitted: answer?.optionIndex !== undefined,
    optionIndex: answer?.optionIndex,
    word: answer?.word,
    words: answer?.words,
    cloud: kind === "word_cloud" ? wordCloud(state.answers) : undefined,
  };
}

export function resultsPayload(state: RoomState, userId?: string) {
  const question = state.questions[state.questionIndex];
  if (!question) return null;
  const kind = questionKind(question);
  const answer = userId ? state.answers[userId] : undefined;
  const youCorrect =
    kind === "mcq" && answer?.optionIndex !== undefined
      ? answer.optionIndex === question.correctIndex
      : undefined;
  return {
    type: "results" as const,
    index: state.questionIndex,
    kind,
    prompt: question.prompt,
    options: kind === "mcq" ? question.options : [],
    counts: kind === "mcq" ? answerCounts(state, question.options.length) : [],
    correctIndex: kind === "mcq" ? question.correctIndex : undefined,
    explanation: question.explanation,
    words: kind === "word_cloud" ? wordCloud(state.answers) : [],
    youAnswered: userId ? Boolean(answer) : undefined,
    youCorrect,
    youPoints:
      youCorrect === undefined
        ? undefined
        : scoreAnswer(
            youCorrect,
            answer?.elapsedMs ?? 0,
            questionScoreRule(question),
          ),
  };
}

export function leaderboardPayload(state: RoomState) {
  return {
    type: "leaderboard" as const,
    index: state.questionIndex,
    total: state.questions.length,
    last: state.questionIndex >= state.questions.length - 1,
    leaderboard: leaderboard(state),
  };
}

export function endedPayload(state: RoomState) {
  return {
    type: "ended" as const,
    leaderboard: leaderboard(state),
  };
}

export function snapshotFor(state: RoomState, userId: string) {
  if (state.phase === "lobby") return lobbyPayload(state);
  if (state.phase === "question") {
    return questionPayload(state, userId) ?? lobbyPayload(state);
  }
  if (state.phase === "results") {
    return resultsPayload(state, userId) ?? lobbyPayload(state);
  }
  if (state.phase === "leaderboard") return leaderboardPayload(state);
  return endedPayload(state);
}
