import { describe, expect, it } from "vitest";
import { buildDayPackDocuments } from "./day-pack-extract";

describe("buildDayPackDocuments", () => {
  it("requires notes or handout", async () => {
    await expect(
      buildDayPackDocuments({
        homework: new File(["x"], "hw.docx"),
      }),
    ).rejects.toThrow(/notes or a handout/i);
  });
});
