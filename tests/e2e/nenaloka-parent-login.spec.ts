import { expect, test } from "@playwright/test";
import { adminSession } from "./helpers";

test("login and create-account enforce Google-only auth for student, parent, and teacher", async ({
  page,
}) => {
  const socialCalls: Array<{ provider?: string; callbackURL?: string }> = [];
  await page.route("**/api/auth/sign-in/social", async (route) => {
    const body = route.request().postDataJSON() as {
      provider?: string;
      callbackURL?: string;
    };
    socialCalls.push(body);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ redirect: false }),
    });
  });

  // /login: Student, Parent, Teacher login-only (no create buttons on role cards)
  await page.goto("/login");
  await expect(page.getByTestId("login-role-student")).toBeVisible();
  await expect(page.getByTestId("login-role-parent")).toBeVisible();
  await expect(page.getByTestId("login-role-teacher")).toBeVisible();
  await expect(page.getByTestId("register-role-student")).toHaveCount(0);
  await expect(page.getByTestId("register-role-parent")).toHaveCount(0);

  // Student login: Google only (no email/password inputs)
  await page.getByTestId("login-role-student").click();
  await expect(page).toHaveURL(/\/login\/student$/);
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page.getByTestId("google-login-submit").click();
  await expect.poll(() => socialCalls.length).toBe(1);
  expect(socialCalls[0]).toMatchObject({ provider: "google" });
  expect(socialCalls[0]?.callbackURL).toContain(
    "/login/google-complete?role=student&mode=login",
  );

  // Parent login: Google only (no email/password inputs)
  await page.goto("/login");
  await page.getByTestId("login-role-parent").click();
  await expect(page).toHaveURL(/\/login\/parent$/);
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page.getByTestId("google-login-submit").click();
  await expect.poll(() => socialCalls.length).toBe(2);
  expect(socialCalls[1]?.callbackURL).toContain(
    "/login/google-complete?role=parent&mode=login",
  );

  // Teacher login: Google only, no self-registration
  await page.goto("/login");
  await page.getByTestId("login-role-teacher").click();
  await expect(page).toHaveURL(/\/login\/teacher$/);
  await expect(page.getByTestId("teacher-login-form")).toBeVisible();
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page.getByTestId("google-login-submit").click();
  await expect.poll(() => socialCalls.length).toBe(3);
  expect(socialCalls[2]?.callbackURL).toContain(
    "/login/google-complete?role=teacher&mode=login",
  );

  // /create-account: Student and Parent Google registration only + Teacher login-only link
  await page.goto("/create-account");
  await expect(page.getByTestId("register-role-student")).toBeVisible();
  await expect(page.getByTestId("register-role-parent")).toBeVisible();
  await expect(page.getByTestId("login-role-student")).toBeVisible();
  await expect(page.getByTestId("login-role-parent")).toBeVisible();
  await expect(page.getByTestId("create-account-teacher-login")).toBeVisible();

  await page.getByTestId("register-role-student").click();
  await expect(page).toHaveURL(/\/create-account\/student$/);
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page.getByTestId("google-register-submit").click();
  await expect.poll(() => socialCalls.length).toBe(4);
  expect(socialCalls[3]?.callbackURL).toContain(
    "/login/google-complete?role=student&mode=register",
  );

  await page.goto("/create-account");
  await page.getByTestId("register-role-parent").click();
  await expect(page).toHaveURL(/\/create-account\/parent$/);
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page.getByTestId("google-register-submit").click();
  await expect.poll(() => socialCalls.length).toBe(5);
  expect(socialCalls[4]?.callbackURL).toContain(
    "/login/google-complete?role=parent&mode=register",
  );
});

test("admin registers teacher with Google email only (no password field)", async ({
  page,
}) => {
  await adminSession(page.request);
  await page.goto("/admin/teachers/new");
  await expect(page.getByTestId("admin-teacher-password")).toHaveCount(0);
  await page.getByTestId("admin-teacher-name").fill("Nimali Perera");
  await page
    .getByTestId("admin-teacher-email")
    .fill("nimali.teacher@gmail.com");
  await page.getByTestId("admin-teacher-save").click();
  await expect(page).toHaveURL(/\/admin\/teachers$/);
  await expect(
    page.locator("tr", { hasText: "nimali.teacher@gmail.com" }).first(),
  ).toBeVisible();
});
