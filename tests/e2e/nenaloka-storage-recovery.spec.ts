import { expect, test } from "@playwright/test";
import {
  account,
  adminSession,
  E2E_HEADERS,
  signInEmail,
  teacherAccount,
} from "./helpers";

test("all primary routes recover cleanly from legacy & malformed localStorage state", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem(
      "nenaloka_prototype_state_v1",
      JSON.stringify({
        doubts: null,
        bankSlips: null,
        readNotificationIds: null,
        teacherLiveSessions: [
          {
            id: "ls-bad",
            day: "Monday",
            time: "5 PM",
            subject: "Science",
            grade: 8,
            topic: "Light",
            mediumLabel: "si",
            channel: "Zoom Live",
            meetingUrl: "",
            materialsReady: true,
            streamKey: "k",
          },
        ],
      }),
    );
    localStorage.setItem(
      "nenaloka_state_v2",
      JSON.stringify({
        version: 2,
        courses: [
          {
            id: "proto-1",
            title: "Old String Title",
            subject: "Science",
            grade: 8,
            medium: "si",
            term: 2,
            isFree: true,
            status: "published",
          },
        ],
        units: [
          {
            id: "u-1",
            courseId: "proto-1",
            title: "Unit 1",
            order: 0,
            status: "published",
          },
        ],
        lessons: [
          {
            id: "tl-1",
            courseId: "proto-1",
            unitId: "u-1",
            order: 0,
            kind: "video",
            title: "Old Lesson",
            status: "published",
          },
        ],
        quizzes: [
          {
            id: "tq-1",
            title: "Old Quiz",
            subject: "Science",
            grade: 8,
            courseId: "proto-1",
            status: "published",
          },
        ],
        questions: [
          {
            id: "q-1",
            prompt: "Q?",
            options: ["A", "B", "C", "D"],
            correctIndex: 0,
          },
        ],
        classes: [{ id: "cls-1", name: "8A" }],
        students: [{ id: "kasun", name: "Kasun" }],
        progress: [
          {
            studentId: "kasun",
            courseId: "proto-1",
            completedLessonIds: ["tl-1"],
            lastActiveAt: "2026-11-01T00:00:00Z",
          },
        ],
      }),
    );
    localStorage.setItem(
      "nenaloka_syllabus_v1",
      JSON.stringify([{ grade: 8 }]),
    );
  });

  const routes = [
    "/home",
    "/courses",
    "/course",
    "/lesson",
    "/quiz",
    "/quiz-result",
    "/me",
    "/teacher",
    "/teacher/courses",
    "/teacher/courses/proto-1",
    "/teacher/quizzes",
    "/teacher/students",
    "/parent",
    "/admin",
    "/admin/teachers",
  ];
  for (const r of routes) {
    await page.goto(r);
    await expect(
      page.getByText(/Something went wrong/i),
      `Unexpected error boundary on ${r}`,
    ).toHaveCount(0);
    await expect(page.locator("main:visible").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

// Prototype “continue into demo lesson” chain; real student loop is in
// lms-student-loop.spec.ts.
test.skip("onboarding continue chain and primary student navigation render without console errors", async ({
  page,
}) => {
  await page.goto("/create-account");
});

test("wide desktop portals fill available horizontal width without empty side gutters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1080 });

  const measure = async (route: string) => {
    await page.goto(route);
    await expect(page.locator("main:visible").first()).toBeVisible();
    const box = await page.evaluate(() => {
      const aside = Array.from(document.querySelectorAll("aside")).find(
        (el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.left <= 4;
        },
      );
      const main = Array.from(document.querySelectorAll("main")).find(
        (el) => el.getBoundingClientRect().width > 0,
      );
      if (!aside || !main) return null;
      const aRect = aside.getBoundingClientRect();
      const mRect = main.getBoundingClientRect();
      return {
        asideRight: Math.round(aRect.right),
        mainLeft: Math.round(mRect.left),
        mainRight: Math.round(mRect.right),
        viewportWidth: window.innerWidth,
      };
    });
    expect(box, `Missing aside/main on ${route}`).not.toBeNull();
    expect(
      Math.abs(box!.mainLeft - box!.asideRight),
      `Left blank gutter on ${route}`,
    ).toBeLessThanOrEqual(2);
    expect(
      Math.abs(box!.viewportWidth - box!.mainRight),
      `Right blank gutter on ${route}`,
    ).toBeLessThanOrEqual(2);
  };

  await teacherAccount(page);
  await measure("/teacher");

  await adminSession(page.request);
  await measure("/admin");

  const studentEmail = await account(page);
  await adminSession(page.request);
  const promoteStudent = await page.request.post("/api/v1/admin/students", {
    headers: E2E_HEADERS,
    data: {
      name: "Width Student",
      email: studentEmail,
      grade: 8,
      medium: "en",
    },
  });
  expect(promoteStudent.ok(), await promoteStudent.text()).toBe(true);
  await signInEmail(page, studentEmail);
  await measure("/student");
  await measure("/student/courses");
});
