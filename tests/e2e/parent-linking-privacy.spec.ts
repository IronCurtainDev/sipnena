import { expect, test } from "@playwright/test";

// Prototype/localStorage co-guardian + privacy flow — API family overview no longer asserts co-guardians.
test.skip("parent co-guardian visibility, issue reporting, blind link requests, and admin verification", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  // 1. Parent signs in to Parent Portal via Google callback.
  await page.route("**/api/auth/get-session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        session: { id: "sess-parent", userId: "user-parent" },
        user: {
          id: "user-parent",
          name: "Priyani Perera",
          email: "priyani@nenaloka.test",
          role: "user",
          emailVerified: true,
        },
      }),
    });
  });
  await page.goto("/login/google-complete?role=parent&mode=login");
  await expect(page).toHaveURL(/\/parent$/);

  // 2. Co-guardians overview shows adults linked to Priyani's children (masked emails) and supports reporting an issue.
  const coOverview = page.getByTestId("parent-co-guardians-overview");
  await expect(coOverview).toBeVisible();
  await expect(coOverview).toContainText("Sunil Perera");
  await expect(coOverview).toContainText("Malini Fernando");
  await expect(coOverview).toContainText("ma***@nenaloka.test");
  await expect(coOverview).not.toContainText("malini@nenaloka.test");

  await page.getByTestId("parent-report-guardian-guard-aunt-stu-kasun").click();
  await expect(page.getByTestId("parent-guardian-report-modal")).toBeVisible();
  await page.getByTestId("parent-report-reason").selectOption("remove-access");
  await page
    .getByTestId("parent-report-details")
    .fill("Aunt Malini no longer needs access to Kasun.");
  await page.getByTestId("parent-report-submit").click();
  await expect(page.getByTestId("parent-guardian-reports-list")).toContainText(
    /Under admin review/i,
  );

  // 3. Privacy check: /parent/link-request must NEVER list or expose other student accounts.
  await page.goto("/parent/link-request");
  await expect(page.getByTestId("parent-link-privacy-notice")).toBeVisible();
  const linkReqBody = await page.locator("main").innerText();
  expect(linkReqBody).not.toMatch(
    /Kavindu Perera|stu-kavindu|kavindu@nenaloka\.test|Test Student|stu-test-default/i,
  );
  const linkReqOptions = await page
    .locator("select option")
    .evaluateAll((els) =>
      els.map(
        (el) => `${el.getAttribute("value") ?? ""}:${el.textContent ?? ""}`,
      ),
    );
  expect(linkReqOptions.some((o) => /stu-|@/.test(o))).toBe(false);

  // Submit two blind requests (unknown child + unlinked real child) with identical generic confirmation.
  await page.getByTestId("parent-link-child-name").fill("Amaya Silva");
  await page.getByTestId("parent-link-child-email").fill("amaya@student.lk");
  await page.getByTestId("parent-link-child-grade").selectOption("9");
  await page.getByTestId("parent-link-child-medium").selectOption("en");
  await page.getByTestId("parent-link-phone").fill("077 555 1212");
  await page.getByTestId("parent-link-note").fill("Tuesday 4pm Science batch");
  await page.getByTestId("parent-link-submit").click();
  await expect(page.getByTestId("parent-link-feedback")).toContainText(
    /verification/i,
  );

  await page.getByTestId("parent-link-child-name").fill("Kavindu Perera");
  await page
    .getByTestId("parent-link-child-email")
    .fill("kavindu@nenaloka.test");
  await page.getByTestId("parent-link-child-grade").selectOption("6");
  await page.getByTestId("parent-link-child-medium").selectOption("si");
  await page.getByTestId("parent-link-submit").click();
  await expect(page.getByTestId("parent-link-feedback")).toContainText(
    /verification/i,
  );

  // 4. Direct URLs to unlinked children are blocked before Admin approval.
  for (const unlinkedRoute of [
    "/parent/child/stu-kavindu",
    "/parent/child/stu-kavindu/progress",
    "/parent/child/stu-kavindu/issues",
  ]) {
    await page.goto(unlinkedRoute);
    await expect(
      page.getByTestId("parent-unlinked-child-notice"),
    ).toBeVisible();
    const text = await page.locator("main").innerText();
    expect(text).not.toMatch(/Kavindu Perera/i);
  }

  // 5. Admin sees action banners on /admin, then resolves reports and requests on one-op screens.
  await page.goto("/admin?demo=1");
  await expect(page.getByTestId("admin-open-reports-banner")).toBeVisible();
  await expect(page.getByTestId("admin-pending-links-banner")).toBeVisible();
  await page.getByTestId("admin-review-open-reports").click();
  await expect(page).toHaveURL(/\/admin\/links\/reports$/);

  const reportItem = page
    .locator('[data-testid^="admin-guardian-report-"]', {
      hasText: "Malini Fernando",
    })
    .first();
  await expect(reportItem).toBeVisible();
  await reportItem
    .locator('[data-testid^="admin-report-note-"]')
    .fill("Removed Malini Fernando from Kasun Perera.");
  await reportItem.locator('[data-testid^="admin-report-unlink-"]').click();

  await page.goto("/admin?demo=1");
  await page.getByTestId("admin-review-pending-links").click();
  await expect(page).toHaveURL(/\/admin\/links\/requests$/);

  const amayaRow = page
    .locator('[data-testid^="admin-pending-link-"]', { hasText: "Amaya Silva" })
    .first();
  await expect(amayaRow).toContainText("amaya@student.lk");
  await expect(amayaRow).toContainText("Grade 9");
  await expect(amayaRow).toContainText("077 555 1212");
  await expect(amayaRow).toContainText(/Manual check needed/i);
  await expect(amayaRow.locator("select")).toHaveValue("");
  await amayaRow.locator('[data-testid^="admin-pending-reject-"]').click();
  await amayaRow
    .locator('[data-testid^="admin-reject-reason-"]')
    .fill("Student email not found in enrollment list");
  await amayaRow.locator('[data-testid^="admin-confirm-reject-"]').click();

  const kavinduRow = page
    .locator('[data-testid^="admin-pending-link-"]', {
      hasText: "Kavindu Perera",
    })
    .first();
  await expect(kavinduRow).toContainText(/Exact email match/i);
  await expect(kavinduRow.locator("select")).toHaveValue("stu-kavindu");
  await kavinduRow.locator('[data-testid^="admin-pending-approve-"]').click();
  await page.goto("/admin/links/active");
  await expect(
    page.getByTestId("admin-existing-link-guard-mother-stu-kavindu"),
  ).toBeVisible();

  // 6. Back in Parent Portal: rejection note & unlocked child link work, and Aunt Malini is unlinked.
  await page.goto("/parent/link-request");
  await expect(
    page.getByText("Student email not found in enrollment list"),
  ).toBeVisible();
  await page
    .locator('[data-testid^="parent-link-open-child-"]')
    .first()
    .click();
  await expect(page).toHaveURL(/\/parent\/child\/stu-kavindu$/);
  await expect(page.getByText("Kavindu Perera").first()).toBeVisible();

  await page.goto("/parent");
  await expect(
    page.getByTestId("parent-co-guardian-card-guard-aunt"),
  ).toHaveCount(0);
  await expect(page.getByTestId("parent-guardian-reports-list")).toContainText(
    "Removed Malini Fernando from Kasun Perera.",
  );

  expect(pageErrors).toEqual([]);
});
