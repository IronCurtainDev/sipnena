import { expect, test } from "@playwright/test";

test("AiyoQuiz join requires student sign-in", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/aiyoquiz/join?code=ZZZ999");
  await expect(page).toHaveURL(/\/login\/student/);
  expect(page.url()).toContain("redirect=");
  await expect(page.getByTestId("nenaloka-login-form")).toBeVisible();
  expect(pageErrors).toEqual([]);
});
