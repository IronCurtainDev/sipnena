import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { account, password } from "./helpers";

export const E2E_ORIGIN = "http://127.0.0.1:4173";
export const E2E_HEADERS = {
  origin: E2E_ORIGIN,
  "x-api-key": "dev-demo-api-key",
  "content-type": "application/json",
};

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

export async function setupTracingCourse(page: Page) {
  await adminSession(page.request);
  const teacherEmail = await account(page);
  await adminSession(page.request);
  const promoteTeacher = await page.request.post("/api/v1/admin/teachers", {
    headers: E2E_HEADERS,
    data: { name: "Trace E2E Teacher", email: teacherEmail, subjects: ["ICT"] },
  });
  expect(promoteTeacher.ok(), await promoteTeacher.text()).toBe(true);

  await signInEmail(page, teacherEmail);
  const courseRes = await page.request.post("/api/v1/teacher/courses", {
    headers: E2E_HEADERS,
    data: {
      title: "Grade 10 ICT Tracking Demo",
      subject: "ICT",
      grade: 10,
      medium: "en",
      term: 1,
      isFree: true,
      initialUnitTitles: ["Unit 1 · Basics", "Unit 2 · Binary"],
    },
  });
  expect(courseRes.ok(), await courseRes.text()).toBe(true);
  const course = (
    (await courseRes.json()) as {
      data: { id: string; units: Array<{ id: string }> };
    }
  ).data;
  const u1 = course.units[0]!.id;
  const u2 = course.units[1]!.id;

  const createLesson = async (body: object) => {
    const res = await page.request.post(
      `/api/v1/teacher/courses/${course.id}/lessons`,
      { headers: E2E_HEADERS, data: body },
    );
    expect(res.ok(), await res.text()).toBe(true);
    return ((await res.json()) as { data: { id: string } }).data.id;
  };

  const videoLessonId = await createLesson({
    unitId: u1,
    title: "ICT Video Walkthrough",
    kind: "video",
    durationMin: 10,
    items: [
      {
        id: crypto.randomUUID(),
        type: "video",
        url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      },
      {
        id: crypto.randomUUID(),
        type: "text",
        heading: "Video Summary",
        body: "Watch the full walkthrough carefully.",
      },
    ],
  });

  const firstLessonId = await createLesson({
    unitId: u1,
    title: "What is ICT?",
    kind: "reading",
    durationMin: 11,
    items: [
      {
        id: crypto.randomUUID(),
        type: "text",
        heading: "ICT Fundamentals",
        body: "ICT turns raw data into structured information.",
      },
      {
        id: crypto.randomUUID(),
        type: "note",
        title: "Exam Tip",
        body: "Always distinguish data from information.",
      },
    ],
  });

  for (const extraTitle of [
    "Hardware Overview",
    "Software Layers",
    "Input & Output Devices",
  ]) {
    await createLesson({
      unitId: u1,
      title: extraTitle,
      kind: "reading",
      durationMin: 8,
      items: [{ id: crypto.randomUUID(), type: "text", body: extraTitle }],
    });
  }

  const quizRes = await page.request.post("/api/v1/teacher/courses/quizzes", {
    headers: E2E_HEADERS,
    data: {
      title: "Unit 1 ICT Quiz",
      courseId: course.id,
      unitId: u1,
      subject: "ICT",
      grade: 10,
      passMark: 50,
      status: "published",
      questions: [
        {
          prompt: "Which component processes data?",
          options: ["CPU", "Monitor"],
          correctIndex: 0,
          explanation: "CPU executes instructions.",
          subject: "ICT",
          grade: 10,
        },
        {
          prompt: "Which memory is volatile?",
          options: ["RAM", "SSD"],
          correctIndex: 0,
          explanation: "RAM loses data when power is off.",
          subject: "ICT",
          grade: 10,
        },
      ],
    },
  });
  expect(quizRes.ok(), await quizRes.text()).toBe(true);
  const quizId = ((await quizRes.json()) as { data: { id: string } }).data.id;

  const quizLessonId = await createLesson({
    unitId: u1,
    title: "Unit 1 Checkpoint Quiz",
    kind: "quiz",
    durationMin: 10,
    quizId,
    items: [],
  });

  const assignmentLessonId = await createLesson({
    unitId: u2,
    title: "Components Audit Assignment",
    kind: "assignment",
    durationMin: 15,
    items: [
      {
        id: crypto.randomUUID(),
        type: "assignment",
        instructions: "List two input and two output devices.",
        maxScore: 20,
      },
    ],
  });

  await createLesson({
    unitId: u2,
    title: "Binary Basics",
    kind: "reading",
    durationMin: 12,
    items: [{ id: crypto.randomUUID(), type: "text", body: "Bits and bytes." }],
  });

  const publish = await page.request.patch(
    `/api/v1/teacher/courses/${course.id}`,
    { headers: E2E_HEADERS, data: { status: "published" } },
  );
  expect(publish.ok(), await publish.text()).toBe(true);

  await adminSession(page.request);
  const studentEmail = await account(page);
  await adminSession(page.request);
  const promoteStudent = await page.request.post("/api/v1/admin/students", {
    headers: E2E_HEADERS,
    data: {
      name: "Trace E2E Student",
      email: studentEmail,
      grade: 10,
      medium: "en",
    },
  });
  expect(promoteStudent.ok(), await promoteStudent.text()).toBe(true);
  const studentId = ((await promoteStudent.json()) as { data: { id: string } })
    .data.id;

  await adminSession(page.request);
  const parentEmail = await account(page);
  await adminSession(page.request);
  const promoteParent = await page.request.post("/api/v1/admin/parents", {
    headers: E2E_HEADERS,
    data: { name: "Trace E2E Parent", email: parentEmail },
  });
  expect(promoteParent.ok(), await promoteParent.text()).toBe(true);
  const parentId = ((await promoteParent.json()) as { data: { id: string } })
    .data.id;

  const linkRes = await page.request.post("/api/v1/admin/parent-links", {
    headers: E2E_HEADERS,
    data: {
      guardianUserId: parentId,
      studentUserId: studentId,
      relationship: "mother",
    },
  });
  expect(linkRes.ok(), await linkRes.text()).toBe(true);

  await signInEmail(page, studentEmail);
  const enroll = await page.request.post("/api/v1/student/courses/enroll", {
    headers: E2E_HEADERS,
    data: { courseId: course.id },
  });
  expect(enroll.ok(), await enroll.text()).toBe(true);

  return {
    courseId: course.id,
    videoLessonId,
    firstLessonId,
    quizLessonId,
    assignmentLessonId,
    teacherEmail,
    studentEmail,
    studentId,
    parentEmail,
  };
}
