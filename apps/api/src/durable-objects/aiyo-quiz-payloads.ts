import type { RoomSummary } from "./aiyo-quiz-room-types";
import { questionScoreRule } from "./aiyo-quiz-score";
import {
  answerCounts,
  leaderboard,
  playerSlots,
  questionKind,
  reviewIndexes,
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
    total: state.questions.length,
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

/** Store the current question's live answers before they are reset. */
export function archiveSnapshot(state: RoomState) {
  const question = state.questions[state.questionIndex];
  if (!question) return;
  const kind = questionKind(question);
  state.history[String(state.questionIndex)] = {
    answered: Object.keys(state.answers).length,
    players: Object.keys(state.players).length,
    counts: kind === "mcq" ? answerCounts(state, question.options.length) : [],
    words: kind === "word_cloud" ? wordCloud(state.answers) : [],
  };
}

/**
 * Host-only results for a question that already revealed, independent of the
 * live question so students' devices and timers keep running.
 */
export function reviewPayload(state: RoomState, index: number) {
  const question = state.questions[index];
  const snapshot = state.history[String(index)];
  if (!question || !snapshot) return null;
  const kind = questionKind(question);
  const indexes = reviewIndexes(state);
  const position = indexes.indexOf(index);
  const livePhase =
    state.phase === "results" || state.phase === "leaderboard"
      ? state.phase
      : "question";
  return {
    type: "review" as const,
    index,
    total: state.questions.length,
    kind,
    prompt: question.prompt,
    options: kind === "mcq" ? question.options : [],
    counts: snapshot.counts,
    correctIndex: kind === "mcq" ? question.correctIndex : undefined,
    explanation: question.explanation,
    words: snapshot.words,
    answered: snapshot.answered,
    players: snapshot.players,
    liveIndex: state.questionIndex,
    livePhase,
    canPrev: position > 0,
    canNext: position >= 0 && position < indexes.length - 1,
  };
}

/** Resolve a raw host request to the nearest stored question snapshot. */
export function resolveReviewPayload(state: RoomState, rawIndex?: number) {
  const indexes = reviewIndexes(state);
  if (!indexes.length) return null;
  const requested = Number(rawIndex);
  const index = Number.isInteger(requested)
    ? (indexes.filter((item) => item <= requested).at(-1) ?? indexes[0]!)
    : indexes[indexes.length - 1]!;
  return reviewPayload(state, index);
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
