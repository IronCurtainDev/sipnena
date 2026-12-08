import { expect, test } from "@playwright/test";

// Prototype/localStorage regression — LMS loop is covered by lms-student-loop.spec.ts.
test.skip("full localStorage tuition workflow: teacher course + deadlines -> student alerts & completion -> parent progress -> admin hub", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  // 1. Teacher creates a free tuition course with a video + PDF + overdue deadline, quiz, and assignment.
  await page.goto("/teacher/courses");
  await page.getByTestId("teacher-new-course").click();
  await page.getByRole("dialog").getByRole("button", { name: "Next" }).click();
  await page
    .getByRole("dialog")
    .getByRole("textbox")
    .first()
    .fill("Grade 8 Science Tuition");
  await page.getByTestId("confirm-create-course").click();

  await expect(page).toHaveURL(/\/teacher\/courses\/.+/);
  const courseId = new URL(page.url()).pathname.split("/").pop()!;

  // Add a unit + video lesson with notes, PDF, and a past deadline (so overdue alert triggers).
  await page.getByRole("button", { name: /Add section|Add unit/i }).click();
  await page.getByRole("button", { name: /Video/i }).first().click();
  await page.getByTestId("lesson-deadline-input").fill("2026-01-10");
  await page.getByRole("button", { name: /^Files$/i }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "reflection-notes.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4\n% Sample tuition PDF\n%%EOF"),
  });
  await expect(page.getByText("reflection-notes.pdf").first()).toBeVisible();
  await page.getByTestId("teacher-lesson-save").click();

  // Add a quiz with a deadline directly in the unit.
  await page.getByTestId("teacher-add-quiz").click();
  await page.getByRole("button", { name: /Create new quiz/i }).click();
  await page.locator("#quiz-title").fill("Reflection Quick Quiz");
  await page.locator("#quiz-due-at").fill("2026-01-12");
  await page.locator("#quiz-prompt").fill("What is the law of reflection?");
  const optionInputs = page
    .getByTestId("teacher-quiz-create")
    .locator('input[type="text"]');
  await optionInputs.nth(1).fill("Angle i equals angle r");
  await optionInputs.nth(2).fill("Light stops completely");
  await page.getByRole("button", { name: /Save & publish/i }).click();

  // Publish course (releases draft units/lessons too).
  await page.getByLabel("Course status").selectOption("published");

  // 2. Grant Kasun Perera access on Students page and check the Deadline & Completion Tracker.
  await page.goto(`/teacher/courses/${courseId}/students`);
  const kasunRow = page
    .locator("tr, article, li", {
      hasText: "Kasun Perera",
    })
    .first();
  await kasunRow.getByRole("button", { name: /Grant access/i }).click();

  const tracker = page.getByTestId("teacher-deadlines-tracker");
  await expect(tracker).toBeVisible();
  await expect(
    tracker.getByText(/System auto-notified/i).first(),
  ).toBeVisible();
  await tracker
    .getByRole("button", { name: /Notify overdue/i })
    .first()
    .click();
  await expect(page.getByRole("status")).toContainText(/Reminder sent/i);

  // Verify Teacher Home surfaces the missed deadline alert.
  await page.goto("/teacher");
  await expect(page.getByTestId("teacher-overdue-alert")).toBeVisible();

  // 3. Sign in as student Kasun Perera via Google callback and verify /home deadlines, /notifications alerts, and lesson completion.
  let googleSession = {
    name: "Kasun Perera",
    email: "kasun@nenaloka.test",
    role: "user",
  };
  await page.route("**/api/auth/get-session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        session: { id: "sess-google", userId: "user-google" },
        user: {
          id: "user-google",
          emailVerified: true,
          ...googleSession,
        },
      }),
    });
  });
  await page.goto("/login/google-complete?role=student&mode=login");
  await expect(page).toHaveURL(/\/student$/);

  // Visiting legacy /home redirects to canonical /student, where all student links use /student/*.
  await page.goto("/home");
  await expect(page).toHaveURL(/\/student$/);
  await expect(page.getByTestId("student-home-deadlines")).toBeVisible();
  await expect(
    page
      .getByTestId("student-home-deadlines")
      .getByText(/Overdue/i)
      .first(),
  ).toBeVisible();

  await page.goto("/student/notifications");
  await expect(page.getByText(/Automatic system alert/i).first()).toBeVisible();
  await expect(page.getByText(/Teacher reminder/i).first()).toBeVisible();

  // Open the video lesson, verify deadline banner + downloadable PDF, and mark done.
  await page.goto(`/student/courses/${courseId}/lesson`);
  await expect(page.getByTestId("lesson-deadline-banner")).toBeVisible();
  await page
    .getByRole("button", { name: /Notes & PDFs|Downloads|Files/i })
    .first()
    .click();
  await expect(page.getByText("reflection-notes.pdf").first()).toBeVisible();

  // 4. Parent signs in via Google callback and checks child progress + missed-deadline alerts.
  googleSession = {
    name: "Priyani Perera",
    email: "priyani@nenaloka.test",
    role: "user",
  };
  await page.goto("/login/google-complete?role=parent&mode=login");

  await expect(page).toHaveURL(/\/parent$/);
  await expect(page.getByTestId("parent-deadline-alerts")).toBeVisible();
  // Ensure every navigation link in the parent sidebar stays inside /parent/*.
  const parentNavHrefs = await page
    .locator("aside nav a[href]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(parentNavHrefs.length).toBeGreaterThan(0);
  expect(parentNavHrefs.every((h) => h?.startsWith("/parent"))).toBe(true);

  await page.getByTestId("parent-child-card-stu-kasun").click();
  await expect(page).toHaveURL(/\/parent\/child\/stu-kasun/);
  await expect(page.getByTestId("parent-child-alerts")).toBeVisible();
  await expect(page.getByTestId("parent-child-deadlines")).toBeVisible();
  await expect(page.getByText("Grade 8 Science Tuition").first()).toBeVisible();

  // Dedicated parent-only Progress & Issues pages stay strictly inside /parent/*.
  await page.getByTestId("parent-child-progress-link").click();
  await expect(page).toHaveURL(/\/parent\/child\/stu-kasun\/progress$/);
  await expect(
    page.getByText(/Parent \/ Guardian Portal/i).first(),
  ).toBeVisible();
  await expect(page.getByTestId("parent-progress-report")).toBeVisible();
  await expect(page.getByText("Grade 8 Science Tuition").first()).toBeVisible();

  await page.goto("/parent/child/stu-kasun/issues");
  await expect(page).toHaveURL(/\/parent\/child\/stu-kasun\/issues$/);
  await expect(
    page.getByText(/Parent \/ Guardian Portal/i).first(),
  ).toBeVisible();
  await expect(page.getByTestId("parent-issues-list")).toBeVisible();
  await expect(page.getByText(/Missed deadline/i).first()).toBeVisible();
  await expect(page.getByText(/Teacher reminder/i).first()).toBeVisible();

  await page.goto("/parent/schedule");
  await expect(
    page.getByText(/Parent \/ Guardian Portal/i).first(),
  ).toBeVisible();

  // 5. Admin hub shows Teachers, Students, and Parent-child links cards.
  await page.goto("/admin?demo=1");
  await expect(page.getByTestId("admin-hub-teachers")).toBeVisible();
  await expect(page.getByTestId("admin-hub-students")).toBeVisible();
  await expect(page.getByTestId("admin-hub-links")).toBeVisible();

  // 6. Strict cross-portal isolation check across all 4 portals (even with ?demo=1).
  const checkLinks = async (route: string, forbidden: RegExp) => {
    await page.goto(route);
    await expect(page.locator('[data-testid^="role-switch-"]')).toHaveCount(0);
    const hrefs = await page
      .locator("a[href^='/']")
      .evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""));
    expect(hrefs.filter((h) => forbidden.test(h))).toEqual([]);
  };

  await checkLinks(
    "/admin?demo=1",
    /^\/(student|home|courses|course|teacher|parent|assignments|progress|me)\b/,
  );
  await checkLinks(
    "/parent?demo=1",
    /^\/(student|home|courses|course|teacher|admin|assignments|progress|me|schedule|help)\b/,
  );
  // Every link inside /student must stay under /student/* (or shared auth/legal).
  await page.goto("/student?demo=1");
  await expect(page.locator("a[href^='/']").first()).toBeVisible();
  await expect(page.locator('[data-testid^="role-switch-"]')).toHaveCount(0);
  const studentHrefs = await page
    .locator("a[href^='/']")
    .evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""));
  expect(studentHrefs.length).toBeGreaterThan(0);
  expect(
    studentHrefs.filter(
      (h) =>
        !/^\/(student(\/|$)|login(\/|$)|signup$|create-account|terms$|privacy$)/.test(
          h,
        ),
    ),
  ).toEqual([]);

  // Re-sign in as teacher via Google callback and check Teacher portal + Course Preview for zero cross-portal links.
  googleSession = {
    name: "Test Teacher",
    email: "teacher@nenaloka.test",
    role: "teacher,user",
  };
  await page.goto("/login/google-complete?role=teacher&mode=login");
  await expect(page).toHaveURL(/\/teacher$/);
  await checkLinks(
    "/teacher?demo=1",
    /^\/(student|home|courses|course|parent|admin|assignments|progress|me|schedule|help)\b/,
  );
  await checkLinks(
    `/teacher/courses/${courseId}/preview`,
    /^\/(student|home|courses|course|parent|admin|assignments|progress|me|schedule|help)\b/,
  );

  expect(pageErrors).toEqual([]);
});
