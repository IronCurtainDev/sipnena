import { describe, expect, it } from "vitest";
import {
  applyMcqAnswer,
  applyWordAnswer,
} from "../src/durable-objects/aiyo-quiz-room-answers";
import { nextAiyoName } from "../src/durable-objects/aiyo-quiz-names";
import {
  canonicalWord,
  emptyRoomState,
  hostEffect,
  normalizeWord,
  issuedEntry,
  QUESTION_CUE_MS,
  questionCueMs,
  scoreAnswer,
  wordCloud,
  type RoomState,
} from "../src/durable-objects/aiyo-quiz-scoring";

describe("AiyoQuiz scoring", () => {
  it("slides a correct answer from max to min and keeps a flat score", () => {
    const rule = {
      maxPoints: 100,
      minPoints: 50,
      timeLimitSeconds: 30,
      fasterAnswers: true,
    };
    expect(scoreAnswer(false, 0, rule)).toBe(0);
    expect(scoreAnswer(true, 0, rule)).toBe(100);
    expect(scoreAnswer(true, 15_000, rule)).toBe(75);
    expect(scoreAnswer(true, 30_000, rule)).toBe(50);
    expect(scoreAnswer(true, 90_000, rule)).toBe(50);
    expect(scoreAnswer(true, 1_000, { ...rule, fasterAnswers: false })).toBe(
      100,
    );
  });

  it("reads a legacy issued name that was stored as a string", () => {
    expect(issuedEntry("Nimal")).toEqual({ displayName: "Nimal" });
    expect(issuedEntry({ displayName: "Sonal", avatar: "🦊" })).toEqual({
      displayName: "Sonal",
      avatar: "🦊",
    });
    expect(issuedEntry({ displayName: "Sonal", avatar: "nope" })).toEqual({
      displayName: "Sonal",
    });
  });

  it("uniquifies a preferred profile name when it is already taken", () => {
    const taken = new Set(["Nimal"]);
    expect(nextAiyoName(taken, "Nimal")).toBe("Nimal 2");
    expect(nextAiyoName(new Set(), "  Kasun Perera  ")).toBe("Kasun Perera");
  });

  it("groups word-cloud answers without changing the first spelling", () => {
    expect(normalizeWord("  ")).toBeNull();
    expect(normalizeWord("a".repeat(31))).toBeNull();
    const answers = {};
    const first = canonicalWord(answers, "  Water ");
    expect(first).toBe("Water");
    const grouped = wordCloud({
      a: { word: "Water", elapsedMs: 10 },
      b: { word: "water", elapsedMs: 20 },
      c: { word: "Light", elapsedMs: 5 },
    });
    expect(grouped).toEqual([
      { text: "Water", count: 2 },
      { text: "Light", count: 1 },
    ]);
  });

  it("lets one student add many ideas without scoring", () => {
    const state: RoomState = {
      ...emptyRoomState(),
      phase: "question",
      questionIndex: 0,
      questionStartedAt: 1_000,
      players: {
        p: {
          userId: "p",
          displayName: "A",
          score: 0,
          correctCount: 0,
          answerMsTotal: 0,
          lastPoints: 0,
        },
      },
      questions: [
        {
          id: "1",
          sortOrder: 0,
          kind: "word_cloud",
          prompt: "Ideas",
          options: [],
          correctIndex: 0,
        },
      ],
    };
    const first = applyWordAnswer(state, "p", "Rivers", 1_100);
    const second = applyWordAnswer(state, "p", "trees", 1_200);
    expect(applyWordAnswer(state, "p", "rivers", 1_300)).toBeNull();
    expect(first?.words.map((word) => word.text)).toEqual(["Rivers"]);
    expect(second?.words.map((word) => word.text).sort()).toEqual([
      "Rivers",
      "trees",
    ]);
    expect(state.players.p?.score).toBe(0);
  });

  it("cues faster-answer MCQ before answers open", () => {
    const question = {
      id: "1",
      sortOrder: 0,
      kind: "mcq" as const,
      prompt: "Q",
      options: ["A", "B"],
      correctIndex: 0,
      fasterAnswers: true,
    };
    expect(questionCueMs(question)).toBe(QUESTION_CUE_MS);
    expect(questionCueMs({ ...question, fasterAnswers: false })).toBe(0);
    expect(
      questionCueMs({
        ...question,
        kind: "word_cloud",
        options: [],
        fasterAnswers: false,
      }),
    ).toBe(0);

    const state: RoomState = {
      ...emptyRoomState(),
      phase: "question",
      questionIndex: 0,
      questionStartedAt: 5_000,
      questions: [question],
      players: {
        p: {
          userId: "p",
          displayName: "A",
          score: 0,
          correctCount: 0,
          answerMsTotal: 0,
          lastPoints: 0,
        },
      },
    };
    expect(applyMcqAnswer(state, "p", 0, 4_999)).toBeNull();
    const late = applyMcqAnswer(state, "p", 0, 5_000);
    expect(late).toEqual({ accepted: true, points: 100, correct: true });
    expect(state.answers.p?.elapsedMs).toBe(0);
  });

  it("lets many students submit the same word and counts them", () => {
    const player = (userId: string, displayName: string) => ({
      userId,
      displayName,
      score: 0,
      correctCount: 0,
      answerMsTotal: 0,
      lastPoints: 0,
    });
    const state: RoomState = {
      ...emptyRoomState(),
      phase: "question",
      questionIndex: 0,
      questionStartedAt: 1_000,
      players: {
        a: player("a", "A"),
        b: player("b", "B"),
      },
      questions: [
        {
          id: "1",
          sortOrder: 0,
          kind: "word_cloud",
          prompt: "Ideas",
          options: [],
          correctIndex: 0,
        },
      ],
    };
    expect(applyWordAnswer(state, "a", "Cat", 1_100)?.words).toEqual([
      { text: "Cat", count: 1 },
    ]);
    expect(applyWordAnswer(state, "b", "cat", 1_200)?.words).toEqual([
      { text: "Cat", count: 2 },
    ]);
  });

  it("opens the leaderboard after an MCQ and skips it after a word cloud", () => {
    const state: RoomState = {
      ...emptyRoomState(),
      phase: "question",
      questionIndex: 0,
      questions: [
        {
          id: "1",
          sortOrder: 0,
          kind: "mcq",
          prompt: "Q",
          options: ["A", "B"],
          correctIndex: 0,
        },
        {
          id: "2",
          sortOrder: 1,
          kind: "word_cloud",
          prompt: "W",
          options: [],
          correctIndex: 0,
        },
      ],
    };
    expect(hostEffect(state, "show_results")).toEqual({ type: "results" });
    state.phase = "results";
    expect(hostEffect(state, "next")).toEqual({ type: "leaderboard" });
    state.phase = "leaderboard";
    expect(hostEffect(state, "next")).toEqual({ type: "question", index: 1 });
    state.phase = "question";
    state.questionIndex = 1;
    expect(hostEffect(state, "show_results")).toEqual({ type: "results" });
    state.phase = "results";
    expect(hostEffect(state, "show_leaderboard")).toEqual({ type: "ignore" });
    expect(hostEffect(state, "next")).toEqual({ type: "end" });
  });

  it("keeps MCQ results until the host opens the leaderboard", () => {
    const state: RoomState = {
      ...emptyRoomState(),
      phase: "results",
      questionIndex: 0,
      questions: [
        {
          id: "1",
          sortOrder: 0,
          kind: "mcq",
          prompt: "Q",
          options: ["A", "B"],
          correctIndex: 0,
        },
      ],
    };
    expect(hostEffect(state, "show_leaderboard")).toEqual({
      type: "leaderboard",
    });
    expect(hostEffect(state, "next")).toEqual({ type: "leaderboard" });
  });
});
