import { describe, expect, it } from "vitest";
import { posterFromLessonItemsJson } from "../src/modules/courses/courses.cover-preview";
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
    subjects: ["ICT"],
  });
  expect(created.status, await created.clone().text()).toBe(201);
  return ((await created.json()) as { data: { id: string } }).data;
}

describe("course cover preview", () => {
  it("parses YouTube posters from lesson items_json", () => {
    const poster = posterFromLessonItemsJson(
      JSON.stringify([
        { id: "1", type: "text", body: "intro" },
        {
          id: "2",
          type: "video",
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        },
      ]),
    );
    expect(poster).toBe("https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg");
  });

  it("returns derived YouTube cover on catalog when cover_image_url is null", async () => {
    const admin = await loginAdmin();
    const teacherUser = await signUp(mockEmail(), "cover.teacher@example.com");
    await registerTeacher(admin, teacherUser.email, "Cover Teacher");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("teacher,user", teacherUser.id)
      .run();

    const student = await signUp(mockEmail(), "cover.student@example.com");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("student,user", student.id)
      .run();
    await bindings.DB.prepare(
      `INSERT INTO student_profile (
        user_id, grade, medium, avatar_initials, status, created_at, updated_at
      ) VALUES (?, 10, 'en', 'CS', 'active', ?, ?)`,
    )
      .bind(student.id, new Date().toISOString(), new Date().toISOString())
      .run();

    const created = await call(
      "/api/v1/teacher/courses",
      teacherUser.token,
      "POST",
      {
        title: "ICT Preview",
        subject: "ICT",
        grade: 10,
        medium: "en",
        isFree: true,
        initialUnitTitles: ["Start"],
      },
    );
    expect(created.status, await created.clone().text()).toBe(201);
    const course = (
      (await created.json()) as {
        data: { id: string; units: Array<{ id: string }> };
      }
    ).data;

    const lessonRes = await call(
      `/api/v1/teacher/courses/${course.id}/lessons`,
      teacherUser.token,
      "POST",
      {
        unitId: course.units[0]!.id,
        title: "What is ICT?",
        kind: "video",
        items: [
          {
            id: crypto.randomUUID(),
            type: "video",
            url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
          },
        ],
      },
    );
    expect(lessonRes.status, await lessonRes.clone().text()).toBe(201);

    await call(
      `/api/v1/teacher/courses/${course.id}`,
      teacherUser.token,
      "PATCH",
      { status: "published", visibility: "public", coverImageUrl: null },
    );

    await call(
      `/api/v1/teacher/courses/${course.id}/enrollments`,
      teacherUser.token,
      "POST",
      { studentUserId: student.id },
    );

    const catalog = await call(
      "/api/v1/student/courses/catalog",
      student.token,
    );
    expect(catalog.status, await catalog.clone().text()).toBe(200);
    const body = (await catalog.json()) as {
      data: Array<{ id: string; coverImageUrl: string | null }>;
    };
    const row = body.data.find((item) => item.id === course.id);
    expect(row?.coverImageUrl).toBe(
      "https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg",
    );

    const detail = await call(
      `/api/v1/student/courses/${course.id}`,
      student.token,
    );
    expect(detail.status, await detail.clone().text()).toBe(200);
    const detailBody = (await detail.json()) as {
      data: { coverImageUrl: string | null };
    };
    expect(detailBody.data.coverImageUrl).toBe(
      "https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg",
    );
  });
});
