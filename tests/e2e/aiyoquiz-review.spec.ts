import { expect, test, type Page } from "@playwright/test";
import { studentAccount, teacherAccount } from "./helpers";

const headers = {
  origin: "http://127.0.0.1:4173",
  "x-api-key": "dev-demo-api-key",
};

async function createReadyQuiz(page: Page) {
  const response = await page.request.post("/api/v1/aiyoquiz/quizzes", {
    headers,
    data: {
      title: "Review Flow Check",
      grade: "8",
      learnerGroup: "school",
      subject: "Science",
      status: "ready",
      questions: [
        {
          kind: "mcq",
          prompt: "Where does digestion begin?",
          options: ["Stomach", "Mouth", "Small intestine", "Liver"],
          correctIndex: 1,
          timeLimitSeconds: 60,
          maxPoints: 100,
          minPoints: 50,
          fasterAnswers: false,
        },
        {
          kind: "mcq",
          prompt: "Which organ absorbs most water?",
          options: ["Mouth", "Stomach", "Large intestine", "Lungs"],
          correctIndex: 2,
          timeLimitSeconds: 60,
          maxPoints: 100,
          minPoints: 50,
          fasterAnswers: false,
        },
      ],
    },
  });
  if (!response.ok()) throw new Error(await response.text());
}

test("Teacher can review past questions during a live quiz and return to live", async ({
  browser,
  page,
}) => {
  await teacherAccount(page);
  await createReadyQuiz(page);
  await page.goto("/aiyoquiz/studio");
  await page.locator('[data-testid^="aiyoquiz-host-"]').first().click();
  await expect(page.getByTestId("aiyoquiz-host")).toBeVisible();
  const code = (
    await page.getByTestId("aiyoquiz-join-code").innerText()
  ).trim();

  const studentCtx = await browser.newContext();
  const student = await studentCtx.newPage();
  await studentAccount(student, "Review Student");
  await student.goto(`/aiyoquiz/join?code=${code}`);
  await expect(student.getByTestId("aiyoquiz-join-profile-name")).toContainText(
    "Review Student",
  );
  await student.getByRole("button", { name: "Join the game" }).click();
  await expect(student.getByTestId("aiyoquiz-play")).toBeVisible();
  await page.getByTestId("aiyoquiz-start").click();

  // Question 1: answer, reveal, leaderboard, advance.
  await expect(student.getByTestId("aiyoquiz-option-0")).toBeVisible();
  await student.getByTestId("aiyoquiz-option-0").click();
  await expect(page.getByTestId("aiyoquiz-host-answered-count")).toHaveText(
    "Answered: 1 / 1 students",
  );
  await expect(page.getByTestId("aiyoquiz-live-nav")).toBeVisible();
  await page.getByTestId("aiyoquiz-nav-next").click();
  await expect(page.getByTestId("aiyoquiz-result-bars")).toBeVisible();
  await page.getByTestId("aiyoquiz-nav-next").click();
  await expect(page.getByTestId("aiyoquiz-podium")).toBeVisible();

  // Question 2: answer and reveal, so there is history to review while live.
  await page.getByTestId("aiyoquiz-nav-next").click();
  await expect(student.getByTestId("aiyoquiz-option-2")).toBeVisible();
  await student.getByTestId("aiyoquiz-option-2").click();
  await page.getByTestId("aiyoquiz-nav-next").click();
  await expect(page.getByTestId("aiyoquiz-result-bars")).toBeVisible();

  // Previous opens a read-only review of question 1 for the host only.
  await page.getByTestId("aiyoquiz-nav-prev").click();
  await expect(page.getByTestId("aiyoquiz-review")).toBeVisible();
  await expect(page.getByTestId("aiyoquiz-review")).toContainText(
    "Quiz question 1 of 2",
  );
  await expect(page.getByTestId("aiyoquiz-review")).toContainText(
    "1 of 1 answered",
  );
  await expect(page.getByTestId("aiyoquiz-review")).toContainText(
    "Correct answer",
  );
  await expect(page.getByTestId("aiyoquiz-review")).toContainText("Mouth");
  await expect(student.getByText("Past question review")).toHaveCount(0);

  // Step forward and back through history, then jump back to the live results.
  await page.getByTestId("aiyoquiz-nav-next").click();
  await expect(page.getByTestId("aiyoquiz-review")).toContainText(
    "Quiz question 2 of 2",
  );
  await page.getByTestId("aiyoquiz-nav-prev").click();
  await expect(page.getByTestId("aiyoquiz-review")).toContainText(
    "Quiz question 1 of 2",
  );
  await page.getByTestId("aiyoquiz-nav-live").click();
  await expect(page.getByTestId("aiyoquiz-review")).toHaveCount(0);
  await expect(page.getByTestId("aiyoquiz-result-bars")).toBeVisible();

  // End the quiz, then open the per-question answer report.
  await page.getByRole("button", { name: "End quiz" }).click();
  await page.getByTestId("aiyoquiz-view-report").click();
  await expect(page.getByTestId("aiyoquiz-report")).toBeVisible();
  await expect(page.getByTestId("aiyoquiz-report-question-0")).toContainText(
    "Where does digestion begin?",
  );
  await expect(page.getByTestId("aiyoquiz-report-question-0")).toContainText(
    "1 of 1 answered",
  );
  await expect(page.getByTestId("aiyoquiz-report-option-0-0")).toContainText(
    "Stomach",
  );
  await expect(page.getByTestId("aiyoquiz-report-option-0-0")).toContainText(
    "1",
  );
  await expect(page.getByTestId("aiyoquiz-report-option-0-1")).toContainText(
    "Mouth",
  );
  await expect(page.getByTestId("aiyoquiz-report-question-1")).toContainText(
    "Which organ absorbs most water?",
  );
  await expect(page.getByTestId("aiyoquiz-report")).toContainText("Students");
  await expect(page.getByTestId("aiyoquiz-report")).toContainText("Questions");

  // The report is also reachable later from the quiz card.
  await page.getByTestId("aiyoquiz-report-back").click();
  await expect(page.getByTestId("aiyoquiz-library")).toBeVisible();
  await page.locator('[data-testid^="aiyoquiz-reports-"]').first().click();
  await expect(page.getByTestId("aiyoquiz-report")).toBeVisible();
  await expect(page.getByTestId("aiyoquiz-report-question-0")).toBeVisible();

  await studentCtx.close();
});
