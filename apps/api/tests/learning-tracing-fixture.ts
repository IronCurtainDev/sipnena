import { expect } from "vitest";
import {
  bindings,
  loginAdmin,
  mockEmail,
  origin,
  request,
  signUp,
} from "./helpers";

export function apiCall(
  path: string,
  token: string,
  method = "GET",
  body?: object,
) {
  return request(path, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      origin,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

export async function createTracingFixture() {
  const admin = await loginAdmin();
  const now = new Date().toISOString();

  const teacher = await signUp(mockEmail(), "trace.teacher@example.com");
  await apiCall("/api/v1/admin/teachers", admin, "POST", {
    name: "Trace Teacher",
    email: teacher.email,
    subjects: ["ICT"],
  });
  await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
    .bind("teacher,user", teacher.id)
    .run();

  const student = await signUp(mockEmail(), "trace.student@example.com");
  await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
    .bind("student,user", student.id)
    .run();
  await bindings.DB.prepare(
    `INSERT INTO student_profile (
      user_id, grade, medium, avatar_initials, status, created_at, updated_at
    ) VALUES (?, 10, 'en', 'TS', 'active', ?, ?)`,
  )
    .bind(student.id, now, now)
    .run();

  const parent = await signUp(mockEmail(), "trace.parent@example.com");
  await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
    .bind("parent,user", parent.id)
    .run();
  const linkRes = await apiCall("/api/v1/admin/parent-links", admin, "POST", {
    guardianUserId: parent.id,
    studentUserId: student.id,
    relationship: "mother",
  });
  expect(linkRes.status, await linkRes.clone().text()).toBe(201);

  const outsiderParent = await signUp(
    mockEmail(),
    "outsider.parent@example.com",
  );
  await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
    .bind("parent,user", outsiderParent.id)
    .run();

  const courseRes = await apiCall(
    "/api/v1/teacher/courses",
    teacher.token,
    "POST",
    {
      title: "ICT Tracing Course",
      subject: "ICT",
      grade: 10,
      medium: "en",
      term: 1,
      isFree: true,
      initialUnitTitles: ["Unit 1"],
    },
  );
  expect(courseRes.status, await courseRes.clone().text()).toBe(201);
  const course = (
    (await courseRes.json()) as {
      data: { id: string; units: Array<{ id: string }> };
    }
  ).data;
  const unitId = course.units[0]!.id;

  const videoLesson = (
    (await (
      await apiCall(
        `/api/v1/teacher/courses/${course.id}/lessons`,
        teacher.token,
        "POST",
        {
          unitId,
          title: "What is ICT?",
          kind: "video",
          durationMin: 11,
          items: [
            {
              id: crypto.randomUUID(),
              type: "video",
              url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
            },
          ],
        },
      )
    ).json()) as { data: { id: string } }
  ).data;

  const quizRes = await apiCall(
    "/api/v1/teacher/courses/quizzes",
    teacher.token,
    "POST",
    {
      title: "ICT Checkpoint",
      courseId: course.id,
      unitId,
      subject: "ICT",
      grade: 10,
      passMark: 50,
      status: "published",
      questions: [
        {
          prompt: "What processes data?",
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
          explanation: "RAM clears on power off.",
          subject: "ICT",
          grade: 10,
        },
      ],
    },
  );
  expect(quizRes.status, await quizRes.clone().text()).toBe(201);
  const quiz = ((await quizRes.json()) as { data: { id: string } }).data;

  const quizLesson = (
    (await (
      await apiCall(
        `/api/v1/teacher/courses/${course.id}/lessons`,
        teacher.token,
        "POST",
        {
          unitId,
          title: "Unit 1 Quiz",
          kind: "quiz",
          quizId: quiz.id,
          items: [],
        },
      )
    ).json()) as { data: { id: string } }
  ).data;

  const assignLesson = (
    (await (
      await apiCall(
        `/api/v1/teacher/courses/${course.id}/lessons`,
        teacher.token,
        "POST",
        {
          unitId,
          title: "Hardware Audit",
          kind: "assignment",
          items: [
            {
              id: crypto.randomUUID(),
              type: "assignment",
              instructions: "List 3 devices.",
              maxScore: 20,
            },
          ],
        },
      )
    ).json()) as { data: { id: string } }
  ).data;

  await apiCall(
    `/api/v1/teacher/courses/${course.id}`,
    teacher.token,
    "PATCH",
    {
      status: "published",
    },
  );
  await apiCall("/api/v1/student/courses/enroll", student.token, "POST", {
    courseId: course.id,
  });

  return {
    teacher,
    student,
    parent,
    outsiderParent,
    course,
    quiz,
    videoLesson,
    quizLesson,
    assignLesson,
  };
}
