import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { account, password } from "./helpers";

const origin = "http://127.0.0.1:4173";
const headers = {
  origin,
  "x-api-key": "dev-demo-api-key",
  "content-type": "application/json",
};

async function adminSession(request: APIRequestContext) {
  await request.post("/api/dev/bootstrap-admin", { headers });
  const login = await request.post("/api/auth/sign-in/email", {
    headers,
    data: {
      email: "admin@example.test",
      password: "test-admin-password-123",
    },
  });
  expect(login.ok(), await login.text()).toBe(true);
}

async function signIn(page: Page, email: string) {
  const login = await page.request.post("/api/auth/sign-in/email", {
    headers,
    data: { email, password },
  });
  expect(login.ok(), await login.text()).toBe(true);
}

test("student catalog enroll progress and parent link-request approval", async ({
  browser,
  page,
}) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await adminSession(page.request);

  const teacherEmail = await account(page);
  await adminSession(page.request);
  const promoteTeacher = await page.request.post("/api/v1/admin/teachers", {
    headers,
    data: {
      name: "Loop Teacher",
      email: teacherEmail,
      subjects: ["Science"],
    },
  });
  expect(promoteTeacher.ok(), await promoteTeacher.text()).toBe(true);

  await signIn(page, teacherEmail);
  const courseRes = await page.request.post("/api/v1/teacher/courses", {
    headers,
    data: {
      title: "Loop Science",
      subject: "Science",
      grade: 8,
      medium: "en",
      term: 1,
      isFree: true,
      initialUnitTitles: ["Unit 1"],
    },
  });
  expect(courseRes.ok(), await courseRes.text()).toBe(true);
  const course = (
    (await courseRes.json()) as {
      data: { id: string; units: Array<{ id: string }> };
    }
  ).data;

  const lessonRes = await page.request.post(
    `/api/v1/teacher/courses/${course.id}/lessons`,
    {
      headers,
      data: {
        unitId: course.units[0]!.id,
        title: "Lesson One",
        kind: "reading",
        items: [{ id: crypto.randomUUID(), type: "text", body: "Hello" }],
      },
    },
  );
  expect(lessonRes.ok(), await lessonRes.text()).toBe(true);
  const lesson = ((await lessonRes.json()) as { data: { id: string } }).data;

  const publish = await page.request.patch(
    `/api/v1/teacher/courses/${course.id}`,
    { headers, data: { status: "published" } },
  );
  expect(publish.ok(), await publish.text()).toBe(true);

  await adminSession(page.request);
  const studentEmail = await account(page);
  await adminSession(page.request);
  const promoteStudent = await page.request.post("/api/v1/admin/students", {
    headers,
    data: {
      name: "Loop Student",
      email: studentEmail,
      grade: 8,
      medium: "en",
    },
  });
  expect(promoteStudent.ok(), await promoteStudent.text()).toBe(true);
  const studentId = ((await promoteStudent.json()) as { data: { id: string } })
    .data.id;

  await signIn(page, studentEmail);
  const enroll = await page.request.post("/api/v1/student/courses/enroll", {
    headers,
    data: { courseId: course.id },
  });
  expect(enroll.ok(), await enroll.text()).toBe(true);

  await page.goto(`/student/courses/${course.id}`);
  await expect(page.locator("#course-detail-heading")).toHaveText(
    /Loop Science/i,
  );
  await expect(
    page.getByRole("button", { name: /Start first lesson|Continue|Resume/i }),
  ).toBeVisible();

  const progress = await page.request.post("/api/v1/student/courses/progress", {
    headers,
    data: {
      courseId: course.id,
      lessonId: lesson.id,
      status: "completed",
    },
  });
  expect(progress.ok(), await progress.text()).toBe(true);

  await page.goto(`/student/courses/${course.id}/lesson?lessonId=${lesson.id}`);
  await expect(
    page.getByText(/Lesson One|Marked as completed|Reading/i).first(),
  ).toBeVisible();

  const parentContext = await browser.newContext();
  const parentPage = await parentContext.newPage();
  parentPage.on("pageerror", (error) => pageErrors.push(error.message));

  await adminSession(parentPage.request);
  const parentEmail = await account(parentPage);
  await adminSession(parentPage.request);
  const promoteParent = await parentPage.request.post("/api/v1/admin/parents", {
    headers,
    data: { name: "Loop Parent", email: parentEmail },
  });
  expect(promoteParent.ok(), await promoteParent.text()).toBe(true);

  await signIn(parentPage, parentEmail);
  await parentPage.goto("/parent/link-request");
  await expect(
    parentPage.getByTestId("parent-link-request-form"),
  ).toBeVisible();
  await parentPage.getByTestId("parent-link-child-name").fill("Loop Student");
  await parentPage.getByTestId("parent-link-child-email").fill(studentEmail);
  await parentPage.getByTestId("parent-link-child-grade").selectOption("8");
  await parentPage
    .getByTestId("parent-link-relationship")
    .selectOption("mother");
  await parentPage
    .getByTestId("parent-link-note")
    .fill("Please verify my child");
  await parentPage.getByTestId("parent-link-submit").click();
  await expect(parentPage.getByTestId("parent-link-feedback")).toContainText(
    /submitted|sent|verification/i,
  );

  await adminSession(page.request);
  const pending = await page.request.get(
    "/api/v1/admin/parent-link-requests?status=pending&limit=20",
    { headers },
  );
  expect(pending.ok(), await pending.text()).toBe(true);
  const pendingBody = (await pending.json()) as {
    data: Array<{ id: string; childEmail: string | null }>;
  };
  const requestRow = pendingBody.data.find(
    (row) => row.childEmail === studentEmail,
  );
  expect(requestRow).toBeTruthy();

  const approve = await page.request.post(
    `/api/v1/admin/parent-link-requests/${requestRow!.id}/approve`,
    { headers, data: { studentUserId: studentId } },
  );
  expect(approve.ok(), await approve.text()).toBe(true);

  await signIn(parentPage, parentEmail);
  await parentPage.goto("/parent");
  await expect(parentPage.getByText("Loop Student")).toBeVisible({
    timeout: 15_000,
  });

  const childCourses = await parentPage.request.get(
    `/api/v1/parent/children/${studentId}/courses`,
    { headers },
  );
  expect(childCourses.ok(), await childCourses.text()).toBe(true);
  const childBody = (await childCourses.json()) as {
    data: Array<{ courseId: string; completedLessons: number }>;
  };
  expect(childBody.data).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        courseId: course.id,
        completedLessons: 1,
      }),
    ]),
  );

  await parentContext.close();
  expect(pageErrors).toEqual([]);
});
