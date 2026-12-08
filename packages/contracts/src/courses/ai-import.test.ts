import { describe, expect, it } from "vitest";
import {
  aiDayPackDraftSchema,
  importDayPackRequestSchema,
  importDayPackResultSchema,
} from "./ai-import";

describe("day pack AI import contracts", () => {
  it("accepts a valid import request with notes", () => {
    const parsed = importDayPackRequestSchema.parse({
      dayNumber: 1,
      documents: [
        {
          role: "notes",
          fileName: "notes.docx",
          text: "Chapter introduction",
        },
      ],
    });
    expect(parsed.dayNumber).toBe(1);
  });

  it("rejects requests without notes or handout", () => {
    expect(() =>
      importDayPackRequestSchema.parse({
        dayNumber: 1,
        documents: [
          {
            role: "homework",
            fileName: "hw.docx",
            text: "Do the worksheet",
          },
        ],
      }),
    ).toThrow();
  });

  it("parses AI draft and result envelopes", () => {
    const draft = aiDayPackDraftSchema.parse({
      unitTitle: "Day 1",
      lessons: [
        {
          role: "notes",
          title: "Notes",
          kind: "reading",
          body: "Body text",
        },
      ],
      quiz: null,
    });
    expect(draft.unitTitle).toBe("Day 1");
    const result = importDayPackResultSchema.parse({
      unitId: "u1",
      lessonIds: ["l1"],
      quizId: null,
    });
    expect(result.lessonIds).toEqual(["l1"]);
  });
});
