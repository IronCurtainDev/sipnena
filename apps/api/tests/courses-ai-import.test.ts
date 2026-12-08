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
    subjects: ["ICT"],
  });
  expect(created.status, await created.clone().text()).toBe(201);
  return ((await created.json()) as { data: { id: string } }).data;
}

function mockAiDraft() {
  return {
    unitTitle: "Day 1",
    lessons: [
      {
        role: "notes",
        title: "Day 1 Notes",
        kind: "reading",
        body: "Information systems overview for Grade 10 ICT.",
      },
      {
        role: "handout",
        title: "Day 1 Handout",
        kind: "reading",
        body: "Activity sheet for information systems.",
      },
      {
        role: "homework",
        title: "Day 1 Homework",
        kind: "assignment",
        body: "List three examples of ICT systems at home.",
      },
      {
        role: "marking_scheme",
        title: "Day 1 Quiz",
        kind: "quiz",
        body: "Marking points for Day 1 homework and quiz.",
      },
    ],
    quiz: {
      title: "Day 1 Check",
      passMark: 50,
      questions: [
        {
          prompt: "What does ICT stand for?",
          options: [
            "Information and Communication Technology",
            "Internet Computer Tools",
            "Internal Circuit Testing",
            "Input Control Terminal",
          ],
          correctIndex: 0,
          explanation: "ICT means Information and Communication Technology.",
          difficulty: 1,
        },
      ],
    },
  };
}

describe("teacher day-pack AI import", () => {
  it("creates a draft day unit from mocked Workers AI", async () => {
    const admin = await loginAdmin();
    const teacherUser = await signUp(
      mockEmail(),
      "ai.import.teacher@example.com",
    );
    await registerTeacher(admin, teacherUser.email, "AI Import Teacher");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("teacher,user", teacherUser.id)
      .run();

    const created = await call(
      "/api/v1/teacher/courses",
      teacherUser.token,
      "POST",
      {
        title: "Grade 10 ICT Chapter 1",
        subject: "ICT",
        grade: 10,
        medium: "en",
        term: 1,
        description: "Chapter 1",
      },
    );
    expect(created.status, await created.clone().text()).toBe(201);
    const course = ((await created.json()) as { data: { id: string } }).data;

    const draft = mockAiDraft();
    const ai = {
      run: async () => ({ response: JSON.stringify(draft) }),
    };

    const imported = await request(
      `/api/v1/teacher/courses/${course.id}/import-day-pack`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${teacherUser.token}`,
          origin,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          dayNumber: 1,
          documents: [
            {
              role: "notes",
              fileName: "notes.docx",
              text: "Information systems overview for Grade 10 ICT.",
            },
            {
              role: "handout",
              fileName: "handout.docx",
              text: "Activity sheet for information systems.",
            },
            {
              role: "homework",
              fileName: "homework.docx",
              text: "List three examples of ICT systems at home.",
            },
            {
              role: "marking_scheme",
              fileName: "marking.docx",
              text: "1 mark for each valid ICT example.",
            },
          ],
        }),
      },
      { AI: ai },
    );
    expect(imported.status, await imported.clone().text()).toBe(201);
    const result = (
      (await imported.json()) as {
        data: { unitId: string; lessonIds: string[]; quizId: string | null };
      }
    ).data;
    expect(result.unitId).toBeTruthy();
    expect(result.lessonIds.length).toBeGreaterThanOrEqual(3);
    expect(result.quizId).toBeTruthy();

    const detail = await call(
      `/api/v1/teacher/courses/${course.id}`,
      teacherUser.token,
    );
    expect(detail.status).toBe(200);
    const body = (await detail.json()) as {
      data: {
        units: Array<{ id: string; title: string; status: string }>;
        lessons: Array<{ unitId: string; status: string; kind: string }>;
      };
    };
    const unit = body.data.units.find((u) => u.id === result.unitId);
    expect(unit?.title).toBe("Day 1");
    expect(unit?.status).toBe("draft");
    const unitLessons = body.data.lessons.filter(
      (l) => l.unitId === result.unitId,
    );
    expect(unitLessons.every((l) => l.status === "draft")).toBe(true);
    expect(unitLessons.some((l) => l.kind === "quiz")).toBe(true);
  });

  it("rejects import when AI binding is missing", async () => {
    const admin = await loginAdmin();
    const teacherUser = await signUp(mockEmail(), "ai.missing@example.com");
    await registerTeacher(admin, teacherUser.email, "No AI Teacher");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("teacher,user", teacherUser.id)
      .run();

    const created = await call(
      "/api/v1/teacher/courses",
      teacherUser.token,
      "POST",
      {
        title: "Grade 10 ICT",
        subject: "ICT",
        grade: 10,
        medium: "en",
        term: 1,
      },
    );
    const course = ((await created.json()) as { data: { id: string } }).data;

    const res = await request(
      `/api/v1/teacher/courses/${course.id}/import-day-pack`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${teacherUser.token}`,
          origin,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          dayNumber: 1,
          documents: [
            {
              role: "notes",
              fileName: "notes.docx",
              text: "Notes about networks.",
            },
          ],
        }),
      },
      { AI: undefined },
    );
    expect(res.status).toBe(503);
    const err = (await res.json()) as { error: { code: string } };
    expect(err.error.code).toBe("COURSE_AI_UNAVAILABLE");
  });
});
