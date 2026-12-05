import { expect, test } from "@playwright/test";

test("admin authentication, teachers, students, parent links, audit log, and full-width layout", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.request.post("/api/dev/bootstrap-admin", {
    headers: {
      origin: "http://127.0.0.1:4173",
      "x-api-key": "dev-demo-api-key",
    },
  });

  // 1. Signed-out visitor to /admin is redirected to /login/admin.
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\/admin/);
  await page.getByTestId("login-email").fill("admin@example.test");
  await page.getByTestId("login-password").fill("test-admin-password-123");
  await page.getByTestId("login-submit").click();

  await expect(page).toHaveURL(/\/admin$/);
  await expect(
    page.getByRole("heading", { name: /Admin & Operations Desk/i }),
  ).toBeVisible();
  await expect(page.getByTestId("admin-hub-teachers")).toBeVisible();
  await expect(page.getByTestId("admin-hub-students")).toBeVisible();
  await expect(page.getByTestId("admin-hub-links")).toBeVisible();

  // 2. Wide-screen full-width layout verification on /admin.
  await page.setViewportSize({ width: 1920, height: 1080 });
  const box = await page.evaluate(() => {
    const aside = Array.from(document.querySelectorAll("aside")).find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.left <= 4;
    });
    const main = document.querySelector("main");
    if (!aside || !main) return null;
    return {
      asideRight: Math.round(aside.getBoundingClientRect().right),
      mainLeft: Math.round(main.getBoundingClientRect().left),
      mainRight: Math.round(main.getBoundingClientRect().right),
      viewportWidth: window.innerWidth,
    };
  });
  expect(box).not.toBeNull();
  expect(Math.abs(box!.mainLeft - box!.asideRight)).toBeLessThanOrEqual(2);
  expect(Math.abs(box!.viewportWidth - box!.mainRight)).toBeLessThanOrEqual(2);

  // 3. Teacher registry CRUD backed by D1.
  const suffix = crypto.randomUUID().slice(0, 8);
  const teacherEmail = `teacher-${suffix}@example.com`;
  await page.getByTestId("admin-hub-teachers").click();
  await expect(page).toHaveURL(/\/admin\/teachers$/);
  await page.getByTestId("admin-add-teacher").click();
  await expect(page).toHaveURL(/\/admin\/teachers\/new$/);
  await page.getByTestId("admin-teacher-name").fill("Nimali Fernando");
  await page.getByTestId("admin-teacher-email").fill(teacherEmail);
  await page.getByTestId("admin-teacher-subject-science").click();
  await page.getByTestId("admin-teacher-save").click();
  await expect(page).toHaveURL(/\/admin\/teachers$/);
  await expect(
    page.locator("tr", { hasText: teacherEmail }).first(),
  ).toBeVisible();

  await page.reload();
  const teacherRow = page.locator("tr", { hasText: teacherEmail }).first();
  await expect(teacherRow).toContainText("Nimali Fernando");
  await teacherRow.getByRole("link", { name: "Edit" }).click();
  await expect(page).toHaveURL(/\/admin\/teachers\/.+\/edit$/);
  await page.getByTestId("admin-teacher-name").fill("Ms. Nimali Fernando");
  await page.getByTestId("admin-teacher-save").click();
  await expect(page).toHaveURL(/\/admin\/teachers$/);

  const editedTeacherRow = page
    .locator("tr", { hasText: teacherEmail })
    .first();
  await expect(editedTeacherRow).toContainText("Ms. Nimali Fernando");
  await editedTeacherRow.getByRole("button", { name: "Disable" }).click();
  await expect(editedTeacherRow.getByText("Disabled")).toBeVisible();
  await editedTeacherRow.getByRole("button", { name: "Enable" }).click();
  await expect(editedTeacherRow.getByText("Active")).toBeVisible();

  // 4. Student roster create + detail drawer backed by D1.
  const studentEmail = `student-${suffix}@example.com`;
  await page.goto("/admin/students");
  await page.getByTestId("admin-add-student").click();
  await expect(page).toHaveURL(/\/admin\/students\/new$/);
  await expect(page.getByTestId("admin-student-form")).toBeVisible();
  await page.getByTestId("admin-student-name").fill("Kasun Bandara");
  await page.getByTestId("admin-student-email").fill(studentEmail);
  await page.getByTestId("admin-student-grade").selectOption("10");
  await page.getByTestId("admin-student-medium").selectOption("en");
  await page.getByTestId("admin-student-save").click();
  await expect(page).toHaveURL(/\/admin\/students$/);
  await expect(
    page.locator("tr", { hasText: studentEmail }).first(),
  ).toBeVisible();

  await page.reload();
  const studentRow = page.locator("tr", { hasText: studentEmail }).first();
  await expect(studentRow).toBeVisible();
  await studentRow.getByRole("button", { name: "View" }).click();
  await expect(page.getByTestId("admin-student-drawer")).toContainText(
    studentEmail,
  );
  await page.getByRole("button", { name: "Close" }).click();

  // 5. Parent account registration, manual link, persistence, and unlink.
  const parentEmail = `parent-${suffix}@example.com`;
  await page.goto("/admin/links/new");
  await page.getByTestId("admin-toggle-add-parent").click();
  await page.getByTestId("admin-new-parent-name").fill("Saman Bandara");
  await page.getByTestId("admin-new-parent-email").fill(parentEmail);
  await page.getByTestId("admin-new-parent-submit").click();
  await expect(page.getByTestId("admin-link-guardian")).toContainText(
    parentEmail,
  );
  await page.getByTestId("admin-link-student").selectOption({
    label: `Kasun Bandara · G10 · English Medium (${studentEmail})`,
  });
  await page.getByTestId("admin-link-relationship").selectOption("father");
  await page.getByTestId("admin-link-submit").click();

  await page.goto("/admin/links/active");
  const linkRow = page.locator("tr", { hasText: parentEmail }).first();
  await expect(linkRow).toBeVisible();
  await page.reload();
  await expect(
    page.locator("tr", { hasText: parentEmail }).first(),
  ).toBeVisible();
  await page
    .locator("tr", { hasText: parentEmail })
    .first()
    .getByRole("button", { name: "Unlink" })
    .click();
  await page
    .locator("tr", { hasText: parentEmail })
    .first()
    .getByRole("button", { name: "Confirm unlink" })
    .click();
  await expect(page.locator("tr", { hasText: parentEmail })).toHaveCount(0);

  // 6. Audit log records the real backend actions.
  await page.goto("/admin/audit");
  await expect(page.getByTestId("admin-audit-log")).toContainText(
    "create-teacher",
  );
  await expect(page.getByTestId("admin-audit-log")).toContainText(
    "create-student",
  );

  // 7. Sign out from Admin header returns to /login/admin.
  await page.getByTestId("admin-sign-out").click();
  await expect(page).toHaveURL(/\/login\/admin/);

  expect(pageErrors).toEqual([]);
});
