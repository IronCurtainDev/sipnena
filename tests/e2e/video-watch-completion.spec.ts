import { expect, test } from "@playwright/test";
import { E2E_HEADERS, setupTracingCourse } from "./lesson-tracking-setup";

const MOCK_YT_IFRAME_API = `
window.YT = {
  PlayerState: { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 },
  Player: function (_el, opts) {
    let time = 0;
    const duration = 600;
    let timer = null;
    const api = {
      getDuration: () => duration,
      getCurrentTime: () => time,
      getAvailableQualityLevels: () => ["hd720", "auto"],
      getPlaybackQuality: () => "auto",
      setPlaybackQuality: () => {},
      setPlaybackRate: () => {},
      mute: () => {},
      unMute: () => {},
      seekTo: (sec) => { time = Math.max(0, Math.min(duration, sec)); },
      playVideo: () => {
        clearInterval(timer);
        opts.events?.onStateChange?.({ data: 1, target: api });
        timer = setInterval(() => {
          time = Math.min(duration, time + 1);
          if (time >= duration) {
            clearInterval(timer);
            opts.events?.onStateChange?.({ data: 0, target: api });
          }
        }, 120);
      },
      pauseVideo: () => {
        clearInterval(timer);
        opts.events?.onStateChange?.({ data: 2, target: api });
      },
      stopVideo: () => clearInterval(timer),
      destroy: () => clearInterval(timer),
    };
    setTimeout(() => opts.events?.onReady?.({ target: api }), 20);
    return api;
  },
};
window.onYouTubeIframeAPIReady?.();
`;

test("blocks manual completion and drag-to-end cheating on video lessons", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.route("https://www.youtube.com/iframe_api", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: MOCK_YT_IFRAME_API,
    }),
  );

  await page.setViewportSize({ width: 1440, height: 900 });
  const fx = await setupTracingCourse(page);

  await page.goto(
    `/student/courses/${fx.courseId}/lesson?lessonId=${fx.videoLessonId}`,
  );
  await expect(page.getByTestId("video-watch-requirement")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByTestId("video-watch-requirement")).toContainText(
    "0% / 90% watched to complete",
  );
  // Manual completion button must not exist on unwatched video lessons.
  expect(await page.getByTestId("lesson-complete-toggle").count()).toBe(0);

  // Drag the progress bar straight to 99% and let the video reach ENDED.
  const slider = page.getByRole("slider", { name: "Lesson progress" });
  await expect(slider).toBeVisible();
  await expect
    .poll(async () => slider.boundingBox(), { timeout: 10_000 })
    .not.toBeNull();
  const box = await slider.boundingBox();
  expect(box).toBeTruthy();
  await page.mouse.move(box!.x + box!.width * 0.05, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width * 0.99, box!.y + box!.height / 2, {
    steps: 6,
  });
  await page.mouse.up();

  await page.getByRole("button", { name: /^Play$/ }).click();
  await expect(page.getByTestId("video-incomplete-notice")).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.getByTestId("video-incomplete-notice")).toContainText(
    "Watch at least 90% of the video",
  );
  expect(await page.getByTestId("lesson-completed-badge").count()).toBe(0);

  // Direct API bypass attempt must also be rejected with 400.
  const bypassRes = await page.request.post(
    "/api/v1/student/courses/progress",
    {
      headers: E2E_HEADERS,
      data: {
        courseId: fx.courseId,
        lessonId: fx.videoLessonId,
        status: "completed",
      },
    },
  );
  expect(bypassRes.status()).toBe(400);

  // Reloading must still show the video as incomplete.
  await page.reload();
  await expect(page.getByTestId("video-watch-requirement")).toBeVisible({
    timeout: 15_000,
  });
  expect(await page.getByTestId("lesson-completed-badge").count()).toBe(0);

  // Opening the unit quiz directly and clicking Back returns to the unit's lesson, not course overview.
  await page.goto(
    `/student/courses/${fx.courseId}/lesson?lessonId=${fx.quizLessonId}`,
  );
  await expect(page.getByTestId("lesson-back-button")).toContainText(
    "Back to Lesson",
    { timeout: 15_000 },
  );
  await page.getByTestId("lesson-back-button").click();
  await expect(page).toHaveURL(
    new RegExp(
      `/student/courses/${fx.courseId}/lesson\\?lessonId=${fx.videoLessonId}`,
    ),
  );

  // Navigating from a specific lesson into the quiz and hitting browser Back returns to that lesson.
  await page
    .getByTestId("lesson-playlist-scroll")
    .getByRole("button", { name: /What is ICT\?/ })
    .click();
  await expect(page).toHaveURL(new RegExp(`lessonId=${fx.firstLessonId}`));
  await page
    .getByTestId("lesson-playlist-scroll")
    .getByRole("button", { name: /Unit 1 Checkpoint Quiz/ })
    .click();
  await expect(page).toHaveURL(new RegExp(`lessonId=${fx.quizLessonId}`));
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`lessonId=${fx.firstLessonId}`));
  await expect(
    page.getByRole("heading", { name: "What is ICT?" }),
  ).toBeVisible();

  // Opening the unit quiz directly and clicking Back returns to the unit's lesson, not course overview.
  await page.goto(
    `/student/courses/${fx.courseId}/lesson?lessonId=${fx.quizLessonId}`,
  );
  await expect(page.getByTestId("lesson-back-button")).toContainText(
    "Back to Lesson",
    { timeout: 15_000 },
  );
  await page.getByTestId("lesson-back-button").click();
  await expect(page).toHaveURL(
    new RegExp(
      `/student/courses/${fx.courseId}/lesson\\?lessonId=${fx.videoLessonId}`,
    ),
  );

  // Navigating from a specific lesson into the quiz and hitting browser Back returns to that lesson.
  await page
    .getByTestId("lesson-playlist-scroll")
    .getByRole("button", { name: /What is ICT\?/ })
    .click();
  await expect(page).toHaveURL(new RegExp(`lessonId=${fx.firstLessonId}`));
  await page
    .getByTestId("lesson-playlist-scroll")
    .getByRole("button", { name: /Unit 1 Checkpoint Quiz/ })
    .click();
  await expect(page).toHaveURL(new RegExp(`lessonId=${fx.quizLessonId}`));
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`lessonId=${fx.firstLessonId}`));
  await expect(
    page.getByRole("heading", { name: "What is ICT?" }),
  ).toBeVisible();

  // Clicking Back while in Focus mode restores the lessons sidebar instead of leaving to course overview.
  await page.getByTestId("lesson-focus-toggle").click();
  await expect(page.getByTestId("lesson-playlist-sidebar")).toBeHidden();
  await expect(page.getByTestId("lesson-back-button")).toContainText(
    "Back to Lessons",
  );
  await page.getByTestId("lesson-back-button").click();
  await expect(page.getByTestId("lesson-playlist-sidebar")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`lessonId=${fx.firstLessonId}`));

  expect(pageErrors).toEqual([]);
});
