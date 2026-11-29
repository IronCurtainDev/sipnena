import {
  canonicalWord,
  mcqAward,
  questionKind,
  wordCloud,
  type RoomState,
} from "./aiyo-quiz-scoring";

export type PlayerAck = {
  accepted: true;
  points?: number;
  correct?: boolean;
  word?: string;
};

export function applyMcqAnswer(
  state: RoomState,
  userId: string,
  optionIndex: number,
  now: number,
): PlayerAck | null {
  if (state.phase !== "question" || state.answers[userId]) return null;
  const question = state.questions[state.questionIndex];
  const player = state.players[userId];
  if (!question || !player || questionKind(question) !== "mcq") return null;
  if (
    state.questionStartedAt === null ||
    now < state.questionStartedAt
  ) {
    return null;
  }
  const elapsedMs = Math.max(0, now - state.questionStartedAt);
  const award = mcqAward(question, optionIndex, elapsedMs);
  if (!award) return null;
  state.answers[userId] = { optionIndex, elapsedMs };
  player.score += award.points;
  player.lastPoints = award.points;
  player.answerMsTotal += elapsedMs;
  if (award.correct) player.correctCount += 1;
  return { accepted: true, points: award.points, correct: award.correct };
}

const WORD_LIMIT = 12;

export function applyWordAnswer(
  state: RoomState,
  userId: string,
  raw: string,
  now: number,
): { ack: PlayerAck; words: ReturnType<typeof wordCloud> } | null {
  if (state.phase !== "question") return null;
  const question = state.questions[state.questionIndex];
  const player = state.players[userId];
  if (!question || !player || questionKind(question) !== "word_cloud")
    return null;
  const word = canonicalWord(state.answers, raw);
  if (!word) return null;
  const current = state.answers[userId];
  const words = [...(current?.words ?? (current?.word ? [current.word] : []))];
  const key = word.toLocaleLowerCase();
  if (words.length >= WORD_LIMIT) return null;
  if (words.some((item) => item.toLocaleLowerCase() === key)) return null;
  words.push(word);
  state.answers[userId] = {
    word: words[0],
    words,
    elapsedMs:
      current?.elapsedMs ?? Math.max(0, now - (state.questionStartedAt ?? now)),
  };
  return { ack: { accepted: true, word }, words: wordCloud(state.answers) };
}
