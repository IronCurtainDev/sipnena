import { expect, test } from "@playwright/test";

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

test("admin registers teacher with Google email only and Google callback verifies exact email", async ({
  page,
}) => {
  // 1. Admin creates teacher without password
  await page.goto("/admin/teachers/new");
  await expect(page.getByTestId("admin-teacher-password")).toHaveCount(0);
  await page.getByTestId("admin-teacher-name").fill("Nimali Perera");
  await page
    .getByTestId("admin-teacher-email")
    .fill("nimali.teacher@gmail.com");
  await page.getByTestId("admin-teacher-save").click();
  await expect(page).toHaveURL(/\/admin\/teachers$/);

  // 2. Unregistered Google email is rejected on teacher callback
  let mockEmail = "stranger@gmail.com";
  await page.route("**/api/auth/get-session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        session: { id: "sess-1", userId: "user-1" },
        user: {
          id: "user-1",
          name: "Test Google User",
          email: mockEmail,
          role: "user",
          emailVerified: true,
        },
      }),
    });
  });

  await page.goto("/login/google-complete?role=teacher&mode=login");
  await expect(page).toHaveURL(
    /\/login\/teacher\?error=teacher_not_registered/,
  );
  await expect(page.getByRole("status")).toContainText(/stranger@gmail\.com/i);

  // 3. Exact admin-registered Google email enters /teacher
  mockEmail = "nimali.teacher@gmail.com";
  await page.goto("/login/google-complete?role=teacher&mode=login");
  await expect(page).toHaveURL(/\/teacher$/);

  // 4. Parent Google callback opens /parent with linked child
  mockEmail = "priyani@nenaloka.test";
  await page.goto("/login/google-complete?role=parent&mode=login");
  await expect(page).toHaveURL(/\/parent$/);
  await expect(
    page.getByText(/Parent \/ Guardian Portal/i).first(),
  ).toBeVisible();
  await expect(page.getByText(/Kasun Perera/i).first()).toBeVisible();
});
