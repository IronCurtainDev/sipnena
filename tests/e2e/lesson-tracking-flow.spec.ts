import { expect, test } from "@playwright/test";
import { setupTracingCourse, signInEmail } from "./lesson-tracking-setup";

test("lesson sidebar UX, focus mode, tracing, parent report, and teacher dossier", async ({
  browser,
  page,
}) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.setViewportSize({ width: 1440, height: 900 });
  const fx = await setupTracingCourse(page);

  await page.goto(
    `/student/courses/${fx.courseId}/lesson?lessonId=${fx.firstLessonId}`,
  );
  await expect(page.getByTestId("lesson-playlist-sidebar")).toBeVisible({
    timeout: 15_000,
  });

  // Single <main>, sticky playlist cleanly below portal header, independent scroll pane.
  expect(await page.locator("main").count()).toBe(1);
  const headerBox = await page.locator("header").first().boundingBox();
  const sidebarBox = await page
    .getByTestId("lesson-playlist-sidebar")
    .boundingBox();
  expect(headerBox).toBeTruthy();
  expect(sidebarBox).toBeTruthy();
  expect(sidebarBox!.y).toBeGreaterThanOrEqual(
    headerBox!.y + headerBox!.height - 2,
  );

  // Focus mode hides and re-opens the playlist cleanly.
  await page.getByTestId("lesson-focus-toggle").click();
  await expect(page.getByTestId("lesson-playlist-sidebar")).toBeHidden();
  await page.getByTestId("lesson-focus-toggle").click();
  await expect(page.getByTestId("lesson-playlist-sidebar")).toBeVisible();

  // Complete lesson, save synced notes, and post a real Q&A question.
  await page.getByTestId("lesson-complete-toggle").click();
  await expect(page.getByTestId("lesson-complete-toggle")).toContainText(
    "Completed",
  );

  await page.getByRole("button", { name: /^Notes$/ }).click();
  await page
    .getByPlaceholder(/Write your key takeaways/i)
    .fill("Raw data becomes information after CPU processing.");
  await page.getByRole("button", { name: /Save notes/i }).click();
  await expect(page.getByText(/Saved to your study record/i)).toBeVisible();

  await page.getByRole("button", { name: /^Q&A$/ }).click();
  await page
    .getByPlaceholder(/Ask a question/i)
    .fill("Is cache memory faster than RAM?");
  await page.getByRole("button", { name: /Post question/i }).click();
  await expect(
    page.getByText(/Is cache memory faster than RAM\?/),
  ).toBeVisible();

  // Take the inline API quiz (1 right, 1 wrong so mistake tracking is verified).
  await page
    .getByTestId("lesson-playlist-scroll")
    .getByRole("button", { name: /Unit 1 Checkpoint Quiz/ })
    .click();
  await page.getByRole("button", { name: /Start quiz/i }).click();
  for (let q = 0; q < 2; q += 1) {
    const isCpuQuestion = await page
      .getByRole("heading", { name: /Which component processes data\?/ })
      .isVisible();
    await page
      .getByRole("button", { name: isCpuQuestion ? /CPU/ : /SSD/ })
      .click();
    await page
      .getByRole("button", {
        name: q === 0 ? /Next question/i : /Submit quiz/i,
      })
      .click();
  }
  await expect(page.getByText(/Scored 1 out of 2/i)).toBeVisible();

  // Submit the assignment inside the lesson workspace.
  await page
    .getByTestId("lesson-playlist-scroll")
    .getByRole("button", { name: /Components Audit Assignment/ })
    .click();
  await page
    .getByPlaceholder(/Write your steps/i)
    .fill("Input: keyboard, mouse. Output: monitor, printer.");
  await page.getByRole("button", { name: /Submit assignment/i }).click();
  await expect(
    page.locator("#main-content").getByText(/Submitted to your teacher/i),
  ).toBeVisible();

  // Parent verifies full detailed report & missed quiz question.
  const parentCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const parentPage = await parentCtx.newPage();
  parentPage.on("pageerror", (error) => pageErrors.push(error.message));
  await signInEmail(parentPage, fx.parentEmail);
  await parentPage.goto(`/parent/child/${fx.studentId}`);
  await expect(
    parentPage.getByRole("heading", { level: 2, name: "Trace E2E Student" }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(
    parentPage.getByText(/Raw data becomes information/i),
  ).toBeVisible();

  await parentPage.getByRole("tab", { name: /Quizzes \(1\)/ }).click();
  await parentPage
    .getByRole("button", { name: /Inspect 2 questions/i })
    .click();
  await expect(
    parentPage.getByText(/Which memory is volatile\?/),
  ).toBeVisible();

  await parentPage.getByRole("tab", { name: /Assignments \(1\)/ }).click();
  await expect(parentPage.getByText(/Input: keyboard, mouse\./)).toBeVisible();

  await parentPage.getByRole("tab", { name: /Activity Trace/ }).click();
  await expect(parentPage.getByText(/Submitted assignment/i)).toBeVisible();

  await parentPage.goto("/parent/issues");
  await expect(parentPage.getByTestId("parent-quiz-mistakes")).toContainText(
    "Which memory is volatile?",
  );
  await parentCtx.close();

  // Teacher verifies real roster + detailed dossier drawer + inline grading.
  const teacherCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const teacherPage = await teacherCtx.newPage();
  teacherPage.on("pageerror", (error) => pageErrors.push(error.message));
  await signInEmail(teacherPage, fx.teacherEmail);
  await teacherPage.goto(`/teacher/courses/${fx.courseId}/students`);
  await expect(teacherPage.getByText("Trace E2E Student").first()).toBeVisible({
    timeout: 15_000,
  });
  await teacherPage.getByTestId(`inspect-student-${fx.studentId}`).click();
  const dossier = teacherPage.getByTestId("teacher-student-dossier");
  await expect(dossier).toBeVisible();
  await expect(dossier).toContainText("Raw data becomes information");

  await dossier.getByRole("button", { name: /Assignments \(1\)/ }).click();
  await dossier.locator('input[type="number"]').fill("19");
  await dossier
    .getByPlaceholder(/Add teacher feedback/i)
    .fill("Clear device list.");
  await dossier.getByRole("button", { name: /Save grade/i }).click();
  await expect(dossier).toContainText("19/20");
  await expect(dossier).toContainText("Clear device list.");
  await teacherCtx.close();

  expect(pageErrors).toEqual([]);
});
