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

describe("student LMS loop API", () => {
  it("supports student catalog, self-enroll, progress, and assigned detail", async () => {
    const admin = await loginAdmin();
    const teacherUser = await signUp(mockEmail(), "loop.teacher@example.com");
    await registerTeacher(admin, teacherUser.email, "Loop Teacher");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("teacher,user", teacherUser.id)
      .run();

    const student = await signUp(mockEmail(), "loop.student@example.com");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("student,user", student.id)
      .run();

    const freeRes = await call(
      "/api/v1/teacher/courses",
      teacherUser.token,
      "POST",
      {
        title: "Free Algebra",
        subject: "Math",
        grade: 9,
        medium: "en",
        term: 1,
        isFree: true,
        initialUnitTitles: ["Basics"],
      },
    );
    expect(freeRes.status, await freeRes.clone().text()).toBe(201);
    const freeCourse = (
      (await freeRes.json()) as {
        data: { id: string; units: Array<{ id: string }> };
      }
    ).data;

    const lessonRes = await call(
      `/api/v1/teacher/courses/${freeCourse.id}/lessons`,
      teacherUser.token,
      "POST",
      {
        unitId: freeCourse.units[0]!.id,
        title: "Intro video",
        kind: "video",
        items: [
          {
            id: crypto.randomUUID(),
            type: "video",
            url: "https://example.com/a",
          },
        ],
      },
    );
    expect(lessonRes.status, await lessonRes.clone().text()).toBe(201);
    const lesson = ((await lessonRes.json()) as { data: { id: string } }).data;

    const published = await call(
      `/api/v1/teacher/courses/${freeCourse.id}`,
      teacherUser.token,
      "PATCH",
      { status: "published", visibility: "public" },
    );
    expect(published.status, await published.clone().text()).toBe(200);

    const catalog = await call(
      "/api/v1/student/courses/catalog",
      student.token,
    );
    expect(catalog.status, await catalog.clone().text()).toBe(200);
    const catalogBody = (await catalog.json()) as {
      data: Array<{ id: string; enrolled: boolean; accessRequestStatus: null }>;
    };
    expect(
      catalogBody.data.find((row) => row.id === freeCourse.id),
    ).toMatchObject({ enrolled: false, accessRequestStatus: null });

    const enrolled = await call(
      "/api/v1/student/courses/enroll",
      student.token,
      "POST",
      { courseId: freeCourse.id },
    );
    expect(enrolled.status, await enrolled.clone().text()).toBe(201);

    const myEnrollments = await call(
      "/api/v1/student/courses/enrollments",
      student.token,
    );
    expect(myEnrollments.status, await myEnrollments.clone().text()).toBe(200);
    const enrollmentList = (await myEnrollments.json()) as {
      data: Array<{ courseId: string }>;
    };
    expect(
      enrollmentList.data.some((row) => row.courseId === freeCourse.id),
    ).toBe(true);

    const progress = await call(
      "/api/v1/student/courses/progress",
      student.token,
      "POST",
      {
        courseId: freeCourse.id,
        lessonId: lesson.id,
        status: "completed",
      },
    );
    expect(progress.status, await progress.clone().text()).toBe(200);

    const progressList = await call(
      `/api/v1/student/courses/progress?courseId=${freeCourse.id}`,
      student.token,
    );
    expect(progressList.status, await progressList.clone().text()).toBe(200);
    const progressBody = (await progressList.json()) as {
      data: Array<{ lessonId: string; status: string }>;
    };
    expect(progressBody.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          lessonId: lesson.id,
          status: "completed",
        }),
      ]),
    );

    const assignedRes = await call(
      "/api/v1/teacher/courses",
      teacherUser.token,
      "POST",
      {
        title: "Assigned Only",
        subject: "Math",
        grade: 9,
        medium: "en",
        visibility: "assigned",
        isFree: false,
        initialUnitTitles: ["Private"],
      },
    );
    expect(assignedRes.status, await assignedRes.clone().text()).toBe(201);
    const assigned = ((await assignedRes.json()) as { data: { id: string } })
      .data;
    await call(
      `/api/v1/teacher/courses/${assigned.id}`,
      teacherUser.token,
      "PATCH",
      { status: "published", visibility: "assigned" },
    );
    await call(
      `/api/v1/teacher/courses/${assigned.id}/enrollments`,
      teacherUser.token,
      "POST",
      { studentUserId: student.id },
    );

    const assignedDetail = await call(
      `/api/v1/student/courses/${assigned.id}`,
      student.token,
    );
    expect(assignedDetail.status, await assignedDetail.clone().text()).toBe(
      200,
    );
  });
});
