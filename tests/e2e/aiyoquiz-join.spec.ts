import { expect, test } from "@playwright/test";

test("AiyoQuiz join screen renders friendly errors for unknown codes", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/aiyoquiz/join");
  await page.getByTestId("aiyoquiz-join-input").fill("ZZZ999");
  await expect(page.getByTestId("aiyoquiz-join-info-error")).toContainText(
    "Waiting for host",
  );
  await page.getByRole("button", { name: "Join the game" }).click();
  await expect(page.getByTestId("aiyoquiz-join-error")).toContainText(
    "Quiz not found",
  );
  await expect(page.getByText("Something went wrong")).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});
