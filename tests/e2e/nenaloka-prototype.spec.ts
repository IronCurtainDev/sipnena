import { expect, test } from "@playwright/test";

// Prototype/localStorage catalog and checkout flows; student LMS is covered by
// lms-student-loop and public help/terms remain separately reachable.
test.skip("NenaLoka UI is English-only with no language switcher", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  const enChecks: Array<[string, string | RegExp]> = [
    ["/past-papers", /Past papers/i],
    ["/term-tests", /Term Test/i],
    ["/notes", /Notes|Revision/i],
    ["/live", /LIVE NOW|Live/i],
    ["/doubts", /Ask a Doubt|Doubts/i],
    ["/parent", /Parent|Guardian/i],
    ["/teacher", /Teacher|Tutor/i],
    ["/admin", /Admin/i],
    ["/search", /Search|Recent/i],
    ["/progress", /Progress|Mistake/i],
    ["/saved", /Saved|Bookmark/i],
    ["/downloads", /Download|Offline/i],
    ["/notifications", /Notification/i],
    ["/help", /Frequently Asked Questions|Help/i],
  ];

  await page.goto("/select-grade");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Grade/i);
  await expect(page.getByRole("button", { name: /සිංහල|தமிழ்/i })).toHaveCount(
    0,
  );

  for (const [route, expectedEn] of enChecks) {
    await page.goto(route);
    await expect(page.getByText(expectedEn).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "සිංහල (සි)" })).toHaveCount(
      0,
    );
    await expect(page.getByRole("button", { name: "தமிழ் (த)" })).toHaveCount(
      0,
    );
  }

  expect(errors).toEqual([]);
});

test.skip("NenaLoka Grade 6-11 onboarding, O/L baskets, and curriculum flows", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/select-grade");
  await page.getByTestId("grade-card-11").click();
  await page.getByRole("button", { name: /Continue to Medium/i }).click();
  await expect(page).toHaveURL(/\/select-medium/);

  await page.getByTestId("medium-card-en").click();
  await page.getByRole("button", { name: /Pick Subjects/i }).click();
  await expect(page).toHaveURL(/\/pick-subjects/);
  await expect(page.getByText(/Compulsory Core Subjects/i)).toBeVisible();
  await expect(page.getByText(/Category I \(Basket 1\)/i)).toBeVisible();

  await page.goto("/past-papers");
  await expect(
    page.getByRole("heading", { name: /Past papers for your grade/i }),
  ).toBeVisible();
  await page.getByTestId("past-paper-grade-11").click();
  await page
    .getByRole("link", { name: /Start practice/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/past-papers\//);
  await page.getByRole("button", { name: /\(2\) Concave lens/i }).click();
  await page.getByRole("button", { name: /Check my answers/i }).click();
  await expect(page.getByText(/Your score/i)).toBeVisible();
  await page.goto("/past-papers");
  await page.getByTestId("past-paper-grade-11").click();
  await page
    .getByRole("link", { name: /Start practice/i })
    .nth(1)
    .click();
  await expect(page).toHaveURL(/\/past-papers\//);
  await page
    .getByRole("button", { name: /Show marking points/i })
    .first()
    .click();
  await expect(page.getByText(/Marking points/i).first()).toBeVisible();

  await page.goto("/term-tests");
  await page.getByRole("button", { name: "Term 1" }).click();
  await expect(
    page.locator("article").getByText(/Royal College, Colombo/i),
  ).toBeVisible();

  await page.goto("/notes");
  await page
    .getByRole("button", { name: /Preview PDF/i })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: /Close preview/i }).click();

  await page.goto("/courses");
  await expect(page.locator("main:visible").first()).toBeVisible();

  await page.goto("/live");
  await expect(page.getByText(/LIVE NOW/i).first()).toBeVisible();
  await page.goto("/schedule");
  await expect(
    page.getByRole("heading", { level: 1, name: /Weekly Class Timetable/i }),
  ).toBeVisible();

  await page.goto("/doubts");
  await page.getByRole("button", { name: /Ask a Doubt/i }).click();
  await page
    .getByPlaceholder(/Explain where you got stuck/i)
    .fill("Why is focal length half the radius of curvature?");
  await page.getByRole("button", { name: /Submit Doubt/i }).click();
  await expect(
    page.getByText(/Why is focal length half the radius of curvature\?/i),
  ).toBeVisible();

  expect(errors).toEqual([]);
});

test.skip("NenaLoka checkout bank slip, parent/teacher portals & utilities", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/checkout");
  await expect(
    page.getByRole("tab", { name: /Bank Deposit \/ Slip Upload/i }),
  ).toBeVisible();
  await expect(page.getByText("0089412755")).toBeVisible();
  await page
    .getByRole("button", { name: /Submit Bank Slip for Verification/i })
    .click();
  await expect(page.getByText(/checking your payment/i).first()).toBeVisible();

  await page.goto("/payment-status?demo=1");
  await expect(
    page.getByRole("heading", { name: /Pending Verification/i }),
  ).toBeVisible();

  await page.getByTestId("role-switch-admin").first().click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(
    page.getByRole("heading", { name: /Admin & Operations Desk/i }),
  ).toBeVisible();
  await expect(page.getByTestId("admin-hub-teachers")).toBeVisible();
  await page.goto("/payment-status");
  await page.getByRole("button", { name: /^Approved$/i }).click();
  await expect(
    page.getByRole("heading", { name: /Approved — Class Card Activated!/i }),
  ).toBeVisible();

  await page.goto("/billing");
  await page
    .getByPlaceholder(/Enter scholarship or promo code/i)
    .fill("NENALOKA25");
  await page.getByRole("button", { name: /Apply Voucher/i }).click();
  await expect(page.getByText(/25% Term 2 Study Discount/i)).toBeVisible();

  await page.goto("/parent");
  await expect(
    page.getByText(/Parent \/ Guardian Portal/i).first(),
  ).toBeVisible();
  await expect(page.getByText(/Your children/i).first()).toBeVisible();
  await expect(page.getByText(/Kasun Perera/i).first()).toBeVisible();
  await expect(page.getByText(/Nethmi Perera/i).first()).toBeVisible();
  await expect(page.getByText(/Kavindu Perera/i)).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Past Papers$/i })).toHaveCount(
    0,
  );
  await page.getByTestId("parent-child-card-stu-kasun").click();
  await expect(page).toHaveURL(/\/parent\/child\/stu-kasun/);
  await expect(page.getByTestId("parent-co-guardians")).toBeVisible();
  await expect(page.getByText(/Sunil Perera/i).first()).toBeVisible();
  await expect(page.getByText(/Malini Fernando/i).first()).toBeVisible();

  await page.goto("/teacher");
  await expect(
    page.getByText(/Teacher \/ Tutor Studio/i).first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Ms\. Menaka Jayawardena/i).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /NIE Syllabus Manager/i }),
  ).toHaveCount(0);
  await page.goto("/teacher/schedule");
  await expect(page.getByTestId("teacher-live-sessions")).toBeVisible();
  await expect(page.getByTestId("teacher-new-live-session")).toBeVisible();
  await page.goto("/teacher/courses");
  await expect(
    page.getByRole("heading", {
      name: /My Courses/i,
    }),
  ).toBeVisible();
  await expect(page.getByTestId("teacher-new-course")).toBeVisible();
  await expect(page.getByTestId("teacher-course-list")).toBeVisible();
  await page.getByTestId("teacher-new-course").click();
  await page.getByRole("dialog").getByRole("button", { name: "Next" }).click();
  await page
    .getByRole("dialog")
    .getByRole("textbox")
    .first()
    .fill("Prototype Builder Course");
  await page.getByRole("dialog").getByRole("button", { name: "Next" }).click();
  await page.getByTestId("confirm-create-course").click();
  await expect(page).toHaveURL(/\/teacher\/courses\/.+/);
  await expect(page.getByTestId("teacher-course-builder-topbar")).toBeVisible();
  await expect(page.getByTestId("teacher-curriculum-rail")).toBeVisible();
  await page.goto("/teacher/quizzes");
  await expect(page).toHaveURL(/\/teacher\/quizzes/);
  await expect(page.getByTestId("teacher-quiz-list")).toBeVisible();
  await page.goto("/teacher/doubts");
  await expect(
    page.getByRole("heading", { name: /Student Doubts Queue/i }),
  ).toBeVisible();

  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: /Admin & Operations Desk/i }),
  ).toBeVisible();
  await expect(page.getByTestId("admin-hub-teachers")).toBeVisible();

  await page.goto("/");
  await expect(page.getByTestId("ict-class-landing")).toBeVisible();
  await expect(page.getByTestId("ict-hero-whatsapp")).toBeVisible();
  await expect(page.getByTestId("ict-lms-access")).toBeVisible();
  await expect(page.getByTestId("ict-schedule")).toBeVisible();

  await page.goto("/search");
  await page.getByRole("button", { name: "Light & Mirrors" }).click();
  await expect(page.getByText(/Showing .* results/i)).toBeVisible();

  await page.goto("/progress");
  await page.getByRole("button", { name: /Mistake Bank/i }).click();
  await page.getByRole("button", { name: /Retry Wrong Questions/i }).click();
  await expect(
    page.getByRole("button", { name: /Check Retry Answers/i }),
  ).toBeVisible();

  await page.goto("/quiz-history");
  await expect(
    page.getByRole("heading", { name: /Quiz History & Score Trends/i }),
  ).toBeVisible();

  await page.goto("/saved");
  await page.goto("/downloads");
  await page.goto("/notifications");
  await page.getByRole("button", { name: /Mark all as read/i }).click();
  await page.goto("/help");
  await page.goto("/terms");
  await page.goto("/privacy");
  await page.goto("/refund-policy");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/past-papers");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
  expect(errors).toEqual([]);
});
