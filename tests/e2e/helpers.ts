import { readFile } from "node:fs/promises";
import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const password = "Browser-test-password-42!";
export const E2E_ORIGIN = "http://127.0.0.1:4173";
export const E2E_HEADERS = {
  origin: E2E_ORIGIN,
  "x-api-key": "dev-demo-api-key",
  "content-type": "application/json",
};

export async function emailLink(email: string, subject: string) {
  let link = "";
  await expect
    .poll(async () => {
      const lines = (await readFile(".wrangler/e2e/mailbox.jsonl", "utf8"))
        .split("\n")
        .filter(Boolean);
      const message = lines
        .map(
          (line) =>
            JSON.parse(line) as { to: string; subject: string; text: string },
        )
        .filter((mail) => mail.to === email && mail.subject.includes(subject))
        .at(-1);
      link = message?.text.match(/https?:\/\/\S+/)?.[0] ?? "";
      return Boolean(link);
    })
    .toBe(true);
  return link;
}

export async function adminSession(request: APIRequestContext) {
  await request.post("/api/dev/bootstrap-admin", { headers: E2E_HEADERS });
  const login = await request.post("/api/auth/sign-in/email", {
    headers: E2E_HEADERS,
    data: {
      email: "admin@example.test",
      password: "test-admin-password-123",
    },
  });
  expect(login.ok(), await login.text()).toBe(true);
}

export async function signInEmail(page: Page, email: string) {
  const login = await page.request.post("/api/auth/sign-in/email", {
    headers: E2E_HEADERS,
    data: { email, password },
  });
  expect(login.ok(), await login.text()).toBe(true);
}

export async function account(page: Page, name = "Browser User") {
  const email = `browser-${crypto.randomUUID()}@example.com`;
  const signup = await page.request.post("/api/auth/sign-up/email", {
    headers: { origin: E2E_ORIGIN, "x-api-key": "dev-demo-api-key" },
    data: {
      email,
      name,
      password,
      callbackURL: `${E2E_ORIGIN}/verify-email`,
    },
  });
  expect(signup.ok(), await signup.text()).toBe(true);
  await page.request.get(await emailLink(email, "Verify"));
  await signInEmail(page, email);
  return email;
}

/** Sign up and sign in a student for portal / AiyoQuiz join flows. */
export async function studentAccount(page: Page, name = "E2E Student") {
  return account(page, name);
}

/** Sign up a user, promote them to teacher via Admin, then sign back in. */
export async function teacherAccount(page: Page, name = "E2E Teacher") {
  const email = await account(page);
  await adminSession(page.request);
  const promote = await page.request.post("/api/v1/admin/teachers", {
    headers: E2E_HEADERS,
    data: { name, email, subjects: ["Science"] },
  });
  expect(promote.ok(), await promote.text()).toBe(true);
  await signInEmail(page, email);
  return email;
}
