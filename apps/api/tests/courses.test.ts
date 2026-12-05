import { describe, expect, it } from "vitest";
import {
  bindings,
  loginAdmin,
  mockEmail,
  origin,
  request,
  signUp,
} from "./helpers";

function call(path: string, token: string, method = "GET", body?: object) {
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

async function registerTeacher(admin: string, email: string, name: string) {
  const created = await call("/api/v1/admin/teachers", admin, "POST", {
    name,
    email,
    subjects: ["Science"],
  });
  expect(created.status, await created.clone().text()).toBe(201);
  return ((await created.json()) as { data: { id: string } }).data;
}

describe("role-separated courses API", () => {
  it("supports teacher course curriculum, publish, enrollment, and grading", async () => {
    const admin = await loginAdmin();
    const teacherUser = await signUp(mockEmail(), "course.teacher@example.com");
    await registerTeacher(admin, teacherUser.email, "Course Teacher");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("teacher,user", teacherUser.id)
      .run();

    const student = await signUp(mockEmail(), "course.student@example.com");
    await bindings.DB.prepare(
      `INSERT INTO student_profile (
        user_id, grade, medium, avatar_initials, status, created_at, updated_at
      ) VALUES (?, 10, 'en', 'CS', 'active', ?, ?)`,
    )
      .bind(student.id, new Date().toISOString(), new Date().toISOString())
      .run();

    const me = await call("/api/v1/teacher/me", teacherUser.token);
    expect(me.status, await me.clone().text()).toBe(200);

    const created = await call(
      "/api/v1/teacher/courses",
      teacherUser.token,
      "POST",
      {
        title: "Grade 10 Science",
        subject: "Science",
        grade: 10,
        medium: "en",
        term: 1,
        description: "Term 1 science",
        initialUnitTitles: ["Matter"],
      },
    );
    expect(created.status, await created.clone().text()).toBe(201);
    const course = (
      (await created.json()) as {
        data: { id: string; units: Array<{ id: string }>; status: string };
      }
    ).data;
    expect(course.status).toBe("draft");
    expect(course.units).toHaveLength(1);

    const lessonRes = await call(
      `/api/v1/teacher/courses/${course.id}/lessons`,
      teacherUser.token,
      "POST",
      {
        unitId: course.units[0]!.id,
        title: "Homework 1",
        kind: "assignment",
        items: [
          {
            id: crypto.randomUUID(),
            type: "assignment",
            instructions: "Write a short answer",
            maxScore: 10,
          },
        ],
      },
    );
    expect(lessonRes.status, await lessonRes.clone().text()).toBe(201);
    const lesson = ((await lessonRes.json()) as { data: { id: string } }).data;

    const stranger = await signUp(mockEmail(), "course.stranger@example.com");
    const denied = await call(
      `/api/v1/teacher/courses/${course.id}`,
      stranger.token,
      "PATCH",
      { title: "Hacked" },
    );
    expect(denied.status).toBe(403);

    const published = await call(
      `/api/v1/teacher/courses/${course.id}`,
      teacherUser.token,
      "PATCH",
      { status: "published" },
    );
    expect(published.status, await published.clone().text()).toBe(200);

    const granted = await call(
      `/api/v1/teacher/courses/${course.id}/enrollments`,
      teacherUser.token,
      "POST",
      { studentUserId: student.id },
    );
    expect(granted.status, await granted.clone().text()).toBe(201);

    const submitted = await call(
      "/api/v1/student/courses/submissions",
      student.token,
      "POST",
      {
        courseId: course.id,
        lessonId: lesson.id,
        text: "My answer",
        maxScore: 10,
      },
    );
    expect(submitted.status, await submitted.clone().text()).toBe(201);
    const submission = ((await submitted.json()) as { data: { id: string } })
      .data;

    const graded = await call(
      `/api/v1/teacher/courses/${course.id}/submissions/${submission.id}`,
      teacherUser.token,
      "PATCH",
      { score: 8, teacherComment: "Good work" },
    );
    expect(graded.status, await graded.clone().text()).toBe(200);
    expect(
      ((await graded.json()) as { data: { score: number } }).data.score,
    ).toBe(8);

    const catalog = await call(
      "/api/v1/student/courses/catalog",
      student.token,
    );
    expect(catalog.status, await catalog.clone().text()).toBe(200);

    const sharedGone = await call("/api/v1/courses", teacherUser.token);
    expect(sharedGone.status).toBe(404);

    const disabled = await call(
      `/api/v1/admin/teachers/${teacherUser.id}/disable`,
      admin,
      "POST",
    );
    expect(disabled.status).toBe(200);
    // Disable revokes teacher sessions so the old bearer token is rejected.
    const disabledCreate = await call(
      "/api/v1/teacher/courses",
      teacherUser.token,
      "POST",
      {
        title: "Blocked",
        subject: "Science",
        grade: 10,
        medium: "en",
      },
    );
    expect(disabledCreate.status).toBe(401);
  });
});
