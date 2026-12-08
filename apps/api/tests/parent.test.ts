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

describe("parent portal API", () => {
  it("lists linked children and child course progress counts", async () => {
    const admin = await loginAdmin();
    const parent = await signUp(mockEmail(), "portal.parent@example.com");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("parent,user", parent.id)
      .run();

    const student = await signUp(mockEmail(), "portal.child@example.com");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("student,user", student.id)
      .run();
    const now = new Date().toISOString();
    await bindings.DB.prepare(
      `INSERT INTO student_profile (
        user_id, grade, medium, avatar_initials, status, created_at, updated_at
      ) VALUES (?, 10, 'en', 'PC', 'active', ?, ?)`,
    )
      .bind(student.id, now, now)
      .run();

    const linkRes = await call("/api/v1/admin/parent-links", admin, "POST", {
      guardianUserId: parent.id,
      studentUserId: student.id,
      relationship: "mother",
    });
    expect(linkRes.status, await linkRes.clone().text()).toBe(201);

    const me = await call("/api/v1/parent/me", parent.token);
    expect(me.status, await me.clone().text()).toBe(200);
    const meBody = (await me.json()) as {
      data: { children: Array<{ studentUserId: string; name: string }> };
    };
    expect(meBody.data.children).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ studentUserId: student.id }),
      ]),
    );

    const teacher = await signUp(mockEmail(), "portal.teacher@example.com");
    await call("/api/v1/admin/teachers", admin, "POST", {
      name: "Portal Teacher",
      email: teacher.email,
      subjects: ["Science"],
    });
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("teacher,user", teacher.id)
      .run();

    const courseRes = await call(
      "/api/v1/teacher/courses",
      teacher.token,
      "POST",
      {
        title: "Child Science",
        subject: "Science",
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
    const lessonRes = await call(
      `/api/v1/teacher/courses/${course.id}/lessons`,
      teacher.token,
      "POST",
      {
        unitId: course.units[0]!.id,
        title: "Lesson A",
        kind: "reading",
        items: [{ id: crypto.randomUUID(), type: "text", body: "Hello" }],
      },
    );
    const lesson = ((await lessonRes.json()) as { data: { id: string } }).data;
    await call(`/api/v1/teacher/courses/${course.id}`, teacher.token, "PATCH", {
      status: "published",
    });
    await call("/api/v1/student/courses/enroll", student.token, "POST", {
      courseId: course.id,
    });
    await call("/api/v1/student/courses/progress", student.token, "POST", {
      courseId: course.id,
      lessonId: lesson.id,
      status: "completed",
    });

    const childCourses = await call(
      `/api/v1/parent/children/${student.id}/courses`,
      parent.token,
    );
    expect(childCourses.status, await childCourses.clone().text()).toBe(200);
    const coursesBody = (await childCourses.json()) as {
      data: Array<{
        courseId: string;
        completedLessons: number;
        inProgressLessons: number;
        totalPublishedLessons: number;
      }>;
    };
    expect(coursesBody.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          courseId: course.id,
          completedLessons: 1,
          inProgressLessons: 0,
          totalPublishedLessons: expect.any(Number),
        }),
      ]),
    );
    const matched = coursesBody.data.find((row) => row.courseId === course.id);
    expect(matched?.totalPublishedLessons).toBeGreaterThanOrEqual(1);
  });

  it("creates own link request and admin can approve it", async () => {
    const admin = await loginAdmin();
    const parent = await signUp(mockEmail(), "link.parent@example.com");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("parent,user", parent.id)
      .run();

    const student = await signUp(mockEmail(), "link.child@example.com");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("student,user", student.id)
      .run();
    const now = new Date().toISOString();
    await bindings.DB.prepare(
      `INSERT INTO student_profile (
        user_id, grade, medium, avatar_initials, status, created_at, updated_at
      ) VALUES (?, 9, 'en', 'LC', 'active', ?, ?)`,
    )
      .bind(student.id, now, now)
      .run();

    const createRes = await call(
      "/api/v1/parent/link-requests",
      parent.token,
      "POST",
      {
        childName: "Link Child",
        childEmail: student.email,
        childGrade: 9,
        childMedium: "en",
        relationship: "father",
        note: "Please verify",
      },
    );
    expect(createRes.status, await createRes.clone().text()).toBe(201);
    const created = (
      (await createRes.json()) as {
        data: { id: string; status: string; childName: string };
      }
    ).data;
    expect(created.status).toBe("pending");
    expect(created.childName).toBe("Link Child");

    const listRes = await call("/api/v1/parent/link-requests", parent.token);
    expect(listRes.status, await listRes.clone().text()).toBe(200);
    const listed = (await listRes.json()) as {
      data: Array<{ id: string }>;
    };
    expect(listed.data.some((row) => row.id === created.id)).toBe(true);

    const approveRes = await call(
      `/api/v1/admin/parent-link-requests/${created.id}/approve`,
      admin,
      "POST",
      { studentUserId: student.id },
    );
    expect(approveRes.status, await approveRes.clone().text()).toBe(200);

    const me = await call("/api/v1/parent/me", parent.token);
    expect(me.status, await me.clone().text()).toBe(200);
    const meBody = (await me.json()) as {
      data: { children: Array<{ studentUserId: string }> };
    };
    expect(meBody.data.children).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ studentUserId: student.id }),
      ]),
    );
  });
});
