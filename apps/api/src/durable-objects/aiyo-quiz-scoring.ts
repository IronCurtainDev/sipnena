import { AIYO_AVATARS } from "@repo/contracts";
import { questionScoreRule, scoreAnswer } from "./aiyo-quiz-score";

export {
  questionLimitSeconds,
  questionScoreRule,
  scoreAnswer,
  type ScoreRule,
} from "./aiyo-quiz-score";

export const MAX_AIYO_PLAYERS = 100;

/** Faster-answer MCQ cue: prompt only before timer/answers open. */
export const QUESTION_CUE_MS = 5000;

export type QuestionKind = "mcq" | "word_cloud";

export type RoomQuestion = {
  id: string;
  sortOrder: number;
  kind: QuestionKind;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  timeLimitSeconds?: number;
  maxPoints?: number;
  minPoints?: number;
  fasterAnswers?: boolean;
};

export type IssuedEntry = { displayName: string; avatar?: string };

export type PlayerState = {
  userId: string;
  displayName: string;
  avatar?: string;
  score: number;
  correctCount: number;
  answerMsTotal: number;
  lastPoints: number;
};

export type AnswerState = {
  optionIndex?: number;
  word?: string;
  words?: string[];
  elapsedMs: number;
};

export type QuestionSnapshot = {
  answered: number;
  players: number;
  counts: number[];
  words: Array<{ text: string; count: number }>;
};

export type RoomPhase =
  "lobby" | "question" | "results" | "leaderboard" | "ended";

export type RoomState = {
  sessionId: string;
  quizId: string;
  quizTitle: string;
  hostUserId: string;
  joinCode: string;
  phase: RoomPhase;
  questionIndex: number;
  questionStartedAt: number | null;
  questionSeconds: number;
  questions: RoomQuestion[];
  players: Record<string, PlayerState>;
  issued: Record<string, IssuedEntry | string>;
  answers: Record<string, AnswerState>;
  history: Record<string, QuestionSnapshot>;
};

export type HostEffect =
  | { type: "question"; index: number }
  | { type: "results" }
  | { type: "leaderboard" }
  | { type: "end" }
  | { type: "ignore" };

export function emptyRoomState(): RoomState {
  return {
    sessionId: "",
    quizId: "",
    quizTitle: "",
    hostUserId: "",
    joinCode: "",
    phase: "lobby",
    questionIndex: -1,
    questionStartedAt: null,
    questionSeconds: 25,
    questions: [],
    players: {},
    issued: {},
    answers: {},
    history: {},
  };
}

export function hydrateRoomState(stored: RoomState): RoomState {
  return {
    ...emptyRoomState(),
    ...stored,
    issued: stored.issued ?? {},
    questions: withQuestionKinds(stored.questions ?? []),
    history: stored.history ?? {},
  };
}

export function questionKind(question: RoomQuestion | undefined): QuestionKind {
  return question?.kind === "word_cloud" ? "word_cloud" : "mcq";
}

/** Cue delay before answers open; only faster-answer MCQ. */
export function questionCueMs(question: RoomQuestion | undefined) {
  if (questionKind(question) !== "mcq") return 0;
  return questionScoreRule(question).fasterAnswers ? QUESTION_CUE_MS : 0;
}

export function withQuestionKinds(questions: RoomQuestion[]) {
  return questions.map((question) => {
    const kind = questionKind(question);
    const rule = questionScoreRule(question);
    return {
      ...question,
      kind,
      options: kind === "word_cloud" ? [] : question.options,
      ...rule,
      fasterAnswers: kind === "mcq" && rule.fasterAnswers,
    };
  });
}

const AIYO_AVATAR_SET = new Set<string>(AIYO_AVATARS);

export function cleanAvatar(raw: string | undefined) {
  if (!raw || !AIYO_AVATAR_SET.has(raw)) return undefined;
  return raw;
}

/** Older rooms stored only the display name string. */
export function issuedEntry(
  value: IssuedEntry | string | undefined,
): IssuedEntry | null {
  if (typeof value === "string") {
    const displayName = value.trim();
    return displayName ? { displayName } : null;
  }
  if (!value || typeof value.displayName !== "string") return null;
  const displayName = value.displayName.trim();
  if (!displayName) return null;
  return { displayName, avatar: cleanAvatar(value.avatar) };
}

function hasControlCharacter(value: string) {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 31 || code === 127) return true;
  }
  return false;
}

export function cleanDisplayName(raw: string) {
  let text = "";
  for (const char of raw) {
    if (!hasControlCharacter(char)) text += char;
  }
  text = text.replace(/\s+/g, " ").trim();
  if (text.length < 1 || text.length > 24) return null;
  return text;
}

export function playerSlots(state: RoomState) {
  return Object.keys(state.players).length + Object.keys(state.issued).length;
}

export { canonicalWord, normalizeWord, wordCloud } from "./aiyo-quiz-words";

export function leaderboard(state: RoomState) {
  return Object.values(state.players)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.answerMsTotal - b.answerMsTotal ||
        a.displayName.localeCompare(b.displayName),
    )
    .map((player, index) => ({
      userId: player.userId,
      displayName: player.displayName,
      avatar: player.avatar,
      score: player.score,
      correctCount: player.correctCount,
      answerMsTotal: player.answerMsTotal,
      rank: index + 1,
      delta: player.lastPoints ?? 0,
    }));
}

export function podiumRows(state: RoomState, sessionId: string) {
  return leaderboard(state).map((row) => ({
    id: crypto.randomUUID(),
    sessionId,
    playerKey: row.userId,
    displayName: row.displayName,
    score: row.score,
    correctCount: row.correctCount,
    answerMsTotal: row.answerMsTotal,
  }));
}

export function answerCounts(state: RoomState, optionCount: number) {
  const counts = Array.from({ length: optionCount }, () => 0);
  for (const answer of Object.values(state.answers)) {
    if (
      answer.optionIndex !== undefined &&
      answer.optionIndex >= 0 &&
      answer.optionIndex < optionCount
    ) {
      counts[answer.optionIndex]! += 1;
    }
  }
  return counts;
}

/** Question indexes that have a stored result snapshot, ascending. */
export function reviewIndexes(state: RoomState) {
  return Object.keys(state.history)
    .map(Number)
    .filter(
      (index) =>
        Number.isInteger(index) && index >= 0 && index < state.questions.length,
    )
    .sort((a, b) => a - b);
}

export function hostEffect(state: RoomState, command: string): HostEffect {
  if (command === "end") {
    return state.phase === "ended" ? { type: "ignore" } : { type: "end" };
  }
  if (command === "start" && state.phase === "lobby") {
    return { type: "question", index: 0 };
  }
  if (
    (command === "show_results" || command === "reveal") &&
    state.phase === "question"
  ) {
    return { type: "results" };
  }
  const question = state.questions[state.questionIndex];
  const kind = questionKind(question);
  if (command === "show_leaderboard") {
    return state.phase === "results" && kind === "mcq"
      ? { type: "leaderboard" }
      : { type: "ignore" };
  }
  if (command === "next" || command === "next_question") {
    if (state.phase === "results" && kind === "mcq") {
      return { type: "leaderboard" };
    }
    if (
      (state.phase === "leaderboard" && kind === "mcq") ||
      (state.phase === "results" && kind === "word_cloud")
    ) {
      const next = state.questionIndex + 1;
      if (next >= state.questions.length) return { type: "end" };
      return { type: "question", index: next };
    }
  }
  return { type: "ignore" };
}

export function mcqAward(
  question: RoomQuestion,
  optionIndex: number,
  elapsedMs: number,
) {
  if (
    questionKind(question) !== "mcq" ||
    !Number.isInteger(optionIndex) ||
    optionIndex < 0 ||
    optionIndex >= question.options.length
  ) {
    return null;
  }
  const correct = optionIndex === question.correctIndex;
  return {
    correct,
    points: scoreAnswer(correct, elapsedMs, questionScoreRule(question)),
  };
}
