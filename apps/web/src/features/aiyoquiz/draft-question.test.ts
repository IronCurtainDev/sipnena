import { describe, expect, it } from "vitest";
import {
  blankQuestion,
  findQuestionIssue,
  moveArrayItem,
  toQuestionInput,
  validateQuizDraft,
} from "./draft-question";

describe("AiyoQuiz draft question helpers", () => {
  it("remaps correctIndex accurately when blank earlier options are stripped", () => {
    const q = {
      ...blankQuestion("mcq"),
      prompt: "Which gas do plants absorb?",
      options: ["", "Carbon dioxide", "Oxygen", ""],
      correctIndex: 1,
    };
    const input = toQuestionInput(q);
    expect(input).not.toBeNull();
    expect(input?.options).toEqual(["Carbon dioxide", "Oxygen"]);
    expect(input?.correctIndex).toBe(0);
  });

  it("rejects empty selected correct answer and reports slide index", () => {
    const first = {
      ...blankQuestion("mcq"),
      prompt: "Valid slide",
      options: ["A", "B"],
      correctIndex: 0,
    };
    const second = {
      ...blankQuestion("mcq"),
      prompt: "Needs valid correct choice",
      options: ["Alpha", "", "Beta"],
      correctIndex: 1,
    };
    expect(findQuestionIssue(second, 1)).toContain("Slide 2");
    const validated = validateQuizDraft({
      title: "Science",
      grade: 8,
      learnerGroup: "school",
      subject: "Science",
      status: "ready",
      questions: [first, second],
      fallbackUntitled: false,
    });
    expect(validated.ok).toBe(false);
    if (!validated.ok) {
      expect(validated.slideIndex).toBe(1);
    }
  });

  it("moves options and validates complete drafts cleanly", () => {
    expect(moveArrayItem(["A", "B", "C"], 2, 0)).toEqual(["C", "A", "B"]);
    const validated = validateQuizDraft({
      title: "   ",
      grade: 7,
      learnerGroup: "school",
      subject: "Mathematics",
      status: "ready",
      questions: [
        {
          ...blankQuestion("mcq"),
          prompt: "2 + 2 = ?",
          options: ["3", "4"],
          correctIndex: 1,
          explanation: "Basic addition",
        },
      ],
      fallbackUntitled: true,
    });
    expect(validated.ok).toBe(true);
    if (validated.ok) {
      expect(validated.titled).toBe("Untitled quiz");
      expect(validated.draft.status).toBe("ready");
      expect(validated.draft.questions[0]?.explanation).toBe("Basic addition");
    }
  });
});
