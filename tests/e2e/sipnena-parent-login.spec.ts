import { expect, test } from "@playwright/test";

test("parent role chooser signs in to parent portal", async ({ page }) => {
  await page.goto("/login");
  await page.getByTestId("login-role-parent").click();
  await expect(page).toHaveURL(/\/login\/parent$/);
  const form = page.getByTestId("parent-login-form");
  await form.locator('input[type="email"]').fill("priyani@sipnena.test");
  await form.locator('input[type="password"]').fill("password123");
  await form.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/parent$/);
  await expect(
    page.getByText(/Parent \/ Guardian Portal/i).first(),
  ).toBeVisible();
  await expect(page.getByText(/Kasun Perera/i).first()).toBeVisible();
});

test("welcome language offers student and parent register", async ({
  page,
}) => {
  await page.goto("/welcome-language");
  await page.locator("main:visible button:visible").last().click();
  await expect(page).toHaveURL(/\/create-account$/);
  await expect(page.getByTestId("register-role-student")).toBeVisible();
  await expect(page.getByTestId("register-role-parent")).toBeVisible();
  await expect(page.getByTestId("login-role-student")).toBeVisible();
  await expect(page.getByTestId("login-role-parent")).toBeVisible();
  await page.getByTestId("register-role-student").click();
  await expect(page).toHaveURL(/\/select-grade$/);
});
