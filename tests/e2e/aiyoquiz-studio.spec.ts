import { expect, test } from "@playwright/test";
import { account } from "./helpers";

test("AiyoQuiz Studio is English-only with easy options, management, and status updates", async ({
  browser,
  page,
}) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  await account(page);

  // Even when NenaLoka's global language is Sinhala, /aiyoquiz stays English-only.
  await page.goto("/signup");
  await expect(page.locator("html")).toHaveAttribute("lang", "si");

  await page.goto("/aiyoquiz/join");
  await expect(page.getByTestId("aiyoquiz-join")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Join the game" }),
  ).toBeVisible();
  await page.getByTestId("aiyoquiz-join-input").fill("GGG");
  await page.getByRole("button", { name: "Join the game" }).click();
  await expect(page.getByTestId("aiyoquiz-join-error")).toContainText(
    "Join code must be 6 characters",
  );
  await expect(page.getByTestId("aiyoquiz-join-error")).toContainText(
    "3 of 6 characters",
  );
  await expect(page.getByText("Something went wrong")).toHaveCount(0);

  await page.goto("/aiyoquiz/studio");
  await expect(page.getByTestId("aiyoquiz-library")).toBeVisible();
  await expect(page.getByRole("heading", { name: "My quizzes" })).toBeVisible();
  await expect(page.getByRole("button", { name: "සිංහල (සි)" })).toHaveCount(0);

  // Create a quiz with user-friendly option controls and save as Draft.
  await page.getByTestId("aiyoquiz-create").click();
  await expect(page).toHaveURL(/\/aiyoquiz\/studio\/new$/);
  await expect(page.getByTestId("aiyoquiz-editor")).toBeVisible();

  await page.getByLabel("Quiz title").fill("Gravity Check");
  await expect(page.getByTestId("aiyoquiz-editor-school")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByLabel("Grade").selectOption("9");
  await page.getByLabel("Subject").selectOption("Science");
  await page.getByTestId("aiyoquiz-editor-adult").click();
  await expect(page.getByTestId("aiyoquiz-editor-adult-label")).toBeVisible();
  await expect(page.getByLabel("Grade")).toHaveCount(0);
  await page.getByLabel("Subject").selectOption("Digital Skills");
  await page.getByTestId("aiyoquiz-editor-school").click();
  await page.getByLabel("Grade").selectOption("9");
  await page.getByLabel("Subject").selectOption("Science");

  const panel = page.getByTestId("aiyoquiz-content-panel");
  await panel
    .getByLabel("Question", { exact: false })
    .fill("What pulls objects toward Earth?");

  await page.getByTestId("aiyoquiz-option-input-0").fill("Magnetism");
  await page.getByTestId("aiyoquiz-option-input-1").fill("Friction");
  await page.getByTestId("aiyoquiz-add-option").click();
  await page.getByTestId("aiyoquiz-option-input-2").fill("Gravity");

  await page.getByRole("button", { name: "Move option C up" }).click();
  await page.getByTestId("aiyoquiz-mark-correct-1").click();
  await panel
    .getByLabel("Explanation (optional)", { exact: false })
    .fill("Earth's mass pulls objects downward.");
  await panel.getByRole("button", { name: "20s" }).click();

  await page.getByTestId("aiyoquiz-save").click();
  await expect(page).toHaveURL(/\/aiyoquiz\/studio$/);
  await expect(page.getByTestId("aiyoquiz-library")).toBeVisible();
  await expect(page.getByText("Quiz saved.")).toBeVisible();
  await expect(page.getByText("Gravity Check")).toBeVisible();

  // Copy link puts the full join URL (not a truncated scheme) on the clipboard.
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: "http://127.0.0.1:4173",
  });
  const joinUrlText = await page
    .locator('[data-testid^="aiyoquiz-join-url-"]')
    .first()
    .innerText();
  expect(joinUrlText).toContain("/aiyoquiz/join?code=");
  await page.getByRole("button", { name: "Copy link" }).first().click();
  await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain(joinUrlText);

  // Host live and verify host lobby counter.
  await page.getByRole("button", { name: "Mark ready" }).click();
  await expect(page.getByText("Quiz marked ready to host.")).toBeVisible();
  await page.getByRole("button", { name: "Host live" }).click();
  await expect(page).toHaveURL(/\/aiyoquiz\/host\/[^/]+$/);
  await expect(page.getByTestId("aiyoquiz-host")).toBeVisible();

  // A direct refresh restores the host session from its URL.
  await page.reload();
  await expect(page.getByTestId("aiyoquiz-host")).toBeVisible();
  const joinCode = (
    await page.getByTestId("aiyoquiz-join-code").innerText()
  ).trim();
  await expect(page.getByTestId("aiyoquiz-host-joined-count")).toHaveText(
    "0 students joined",
  );

  // Guest student opens join link -> sees 0 students joined -> joins lobby.
  const studentOneCtx = await browser.newContext();
  const studentOne = await studentOneCtx.newPage();
  await studentOne.goto(`/aiyoquiz/join?code=${joinCode}`);
  await expect(studentOne.getByTestId("aiyoquiz-join-info")).toBeVisible();
  await expect(
    studentOne.getByTestId("aiyoquiz-join-student-count"),
  ).toHaveText("0 students joined");
  await studentOne.getByRole("button", { name: "Join the game" }).click();
  await expect(studentOne.getByTestId("aiyoquiz-play")).toBeVisible();
  await expect(
    studentOne.getByTestId("aiyoquiz-lobby-player-count"),
  ).toHaveText("1 student in lobby");
  await expect(page.getByTestId("aiyoquiz-host-joined-count")).toHaveText(
    "1 student joined",
  );
  await expect(page.getByTestId("aiyoquiz-lobby-roster-count")).toHaveText("1");
  await expect(
    page.getByTestId("aiyoquiz-lobby-roster").getByRole("listitem"),
  ).toHaveCount(1);

  // Host starts question and sees answered counter update live.
  await page.getByTestId("aiyoquiz-start").click();
  await expect(page.getByTestId("aiyoquiz-host-answered-count")).toHaveText(
    "Answered: 0 / 1 students",
  );
  await expect(studentOne.getByTestId("aiyoquiz-option-0")).toBeVisible({
    timeout: 20000,
  });
  await studentOne.getByTestId("aiyoquiz-option-0").click();
  await expect(page.getByTestId("aiyoquiz-host-answered-count")).toHaveText(
    "Answered: 1 / 1 students",
  );

  // Return to Studio while presenting and verify live status + joined student count.
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/aiyoquiz\/studio$/);
  await expect(page.getByTestId("aiyoquiz-library")).toBeVisible();
  await expect(page.getByText("Presenting").first()).toBeVisible();
  await expect(page.getByText("1 student joined")).toBeVisible();

  // Second guest student on join screen sees 1 student joined before joining.
  const studentTwoCtx = await browser.newContext();
  const studentTwo = await studentTwoCtx.newPage();
  await studentTwo.goto(`/aiyoquiz/join?code=${joinCode}`);
  await expect(
    studentTwo.getByTestId("aiyoquiz-join-student-count"),
  ).toHaveText("1 student joined");
  await studentTwoCtx.close();

  // Teacher refreshes Studio and sees 1 student joined, then ends live session from card.
  await page.getByTestId("aiyoquiz-refresh").click();
  await expect(page.getByText("1 student joined")).toBeVisible();
  await page.locator('[data-testid^="aiyoquiz-end-live-"]').first().click();
  await expect(page.getByText("Live session ended.")).toBeVisible();
  await expect(
    page.locator('[data-testid^="aiyoquiz-live-banner-"]'),
  ).toHaveCount(0);

  // Connected student and reloaded student page both show friendly ended state (never Loading/error).
  await expect(studentOne.getByTestId("aiyoquiz-session-ended")).toBeVisible();
  await expect(studentOne.getByText("This live quiz has ended")).toBeVisible();
  await expect(studentOne.getByText("Something went wrong")).toHaveCount(0);
  await studentOne.reload();
  await expect(studentOne.getByTestId("aiyoquiz-session-ended")).toBeVisible();
  await expect(studentOne.getByText("Something went wrong")).toHaveCount(0);

  // Connected student and reloaded student page both show friendly ended state (never Loading/error).
  await expect(studentOne.getByTestId("aiyoquiz-session-ended")).toBeVisible();
  await expect(studentOne.getByText("This live quiz has ended")).toBeVisible();
  await expect(studentOne.getByText("Something went wrong")).toHaveCount(0);
  await studentOne.reload();
  await expect(studentOne.getByTestId("aiyoquiz-session-ended")).toBeVisible();
  await expect(studentOne.getByText("Something went wrong")).toHaveCount(0);
  await studentOneCtx.close();

  // Status updates easily right from the quiz card.
  await page
    .locator('[data-testid^="aiyoquiz-status-toggle-"]')
    .getByRole("button", { name: "Draft" })
    .click();
  await expect(page.getByText("Quiz moved to drafts.")).toBeVisible();
  await page.getByRole("button", { name: "Mark ready" }).click();
  await expect(page.getByText("Quiz marked ready to host.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Host live" })).toBeEnabled();

  await page
    .locator('[data-testid^="aiyoquiz-status-toggle-"]')
    .getByRole("button", { name: "Draft" })
    .click();
  await expect(page.getByText("Quiz moved to drafts.")).toBeVisible();

  // Filters & search work smoothly (All / School / Adult + status).
  await expect(page.getByTestId("aiyoquiz-audience-all")).toBeVisible();
  await page.getByTestId("aiyoquiz-audience-school").click();
  await expect(page.getByTestId("aiyoquiz-grade-all")).toBeVisible();
  await expect(page.getByTestId("aiyoquiz-subject-all")).toBeVisible();
  await page.getByTestId("aiyoquiz-audience-adult").click();
  await expect(page.getByTestId("aiyoquiz-grade-all")).toHaveCount(0);
  await expect(page.getByTestId("aiyoquiz-subject-all")).toBeVisible();
  await page.getByTestId("aiyoquiz-audience-all").click();
  await page.getByTestId("aiyoquiz-filter-ready").click();
  await expect(page.getByText("No quizzes match these filters.")).toBeVisible();
  await page.getByTestId("aiyoquiz-filter-all").click();
  await page.getByTestId("aiyoquiz-search").fill("Gravity");
  await expect(page.getByText("Gravity Check")).toBeVisible();

  // Duplicate and delete with confirmation dialog.
  await page.locator('[data-testid^="aiyoquiz-duplicate-"]').first().click();
  await expect(page.getByText("Quiz duplicated as a draft.")).toBeVisible();
  await expect(page.getByText("Gravity Check (Copy)")).toBeVisible();

  await page.locator('[data-testid^="aiyoquiz-delete-"]').first().click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("Quiz deleted.")).toBeVisible();

  // Reopen remaining quiz in editor, toggle status to Ready, and save.
  await page.locator('[data-testid^="aiyoquiz-edit-"]').first().click();
  await expect(page.getByTestId("aiyoquiz-editor")).toBeVisible();
  await page
    .getByTestId("aiyoquiz-editor-status")
    .getByRole("button", { name: "Ready" })
    .click();
  await page.getByTestId("aiyoquiz-save").click();
  await expect(page.getByTestId("aiyoquiz-library")).toBeVisible();
  await expect(page.getByRole("button", { name: "Host live" })).toBeEnabled();

  // Verify full usable width on 1920x1080 and clean layout on 390x844.
  await page.setViewportSize({ width: 1920, height: 1080 });
  const desktopWidth = await page
    .getByRole("main")
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(desktopWidth).toBeGreaterThanOrEqual(1900);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(mobileOverflow).toBe(false);

  // Audit layout for horizontal overflow and minimum 12px text.
  const layout = await page.evaluate(() => {
    const overflow =
      document.documentElement.scrollWidth > window.innerWidth + 1;
    const tiny: string[] = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (!node.textContent?.trim()) continue;
      const el = node.parentElement;
      if (!el || el instanceof SVGElement) continue;
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const size = Number.parseFloat(style.fontSize);
      if (size > 0 && size < 11.9) {
        tiny.push(`${el.tagName}:${size}:${node.textContent.trim()}`);
      }
    }
    return { overflow, tiny };
  });
  expect(layout.overflow).toBe(false);
  expect(layout.tiny).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
