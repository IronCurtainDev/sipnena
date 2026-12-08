import { describe, expect, it } from "vitest";
import pack from "./fixtures/grade10-ict-ch1-day1-pack.json";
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

describe("Grade 10 ICT Ch1 Day 1 pack import (real DOCX text)", () => {
  it("imports the Day 1 pack into a chapter course", async () => {
    const admin = await loginAdmin();
    const teacherUser = await signUp(mockEmail(), "day1.pack@example.com");
    const createdTeacher = await call("/api/v1/admin/teachers", admin, "POST", {
      name: "Day1 Pack Teacher",
      email: teacherUser.email,
      subjects: ["ICT"],
    });
    expect(createdTeacher.status).toBe(201);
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
        description: "Chapter 1 — Information and Communication Technology",
      },
    );
    expect(created.status, await created.clone().text()).toBe(201);
    const course = ((await created.json()) as { data: { id: string } }).data;

    const draft = {
      unitTitle: "Day 1",
      lessons: [
        {
          role: "notes",
          title: "Day 1 Student Notes",
          kind: "reading",
          body: pack.notes.text,
        },
        {
          role: "handout",
          title: "Day 1 Student Handout",
          kind: "reading",
          body: pack.handout.text,
        },
        {
          role: "homework",
          title: "Day 1 Homework",
          kind: "assignment",
          body: pack.homework.text,
        },
        {
          role: "marking_scheme",
          title: "Day 1 Quiz",
          kind: "quiz",
          body: pack.marking_scheme.text,
        },
      ],
      quiz: {
        title: "Day 1 Check",
        passMark: 50,
        questions: [
          {
            prompt: "Which device is an example of ICT hardware?",
            options: ["Keyboard", "Idea", "Procedure", "Policy"],
            correctIndex: 0,
            explanation: "A keyboard is hardware.",
            difficulty: 1,
          },
          {
            prompt: "What does ICT stand for?",
            options: [
              "Information and Communication Technology",
              "Internal Code Transfer",
              "Internet Cable Tool",
              "Input Control Task",
            ],
            correctIndex: 0,
            explanation:
              "ICT expands to Information and Communication Technology.",
            difficulty: 1,
          },
        ],
      },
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
              fileName: pack.notes.fileName,
              text: pack.notes.text,
            },
            {
              role: "handout",
              fileName: pack.handout.fileName,
              text: pack.handout.text,
            },
            {
              role: "homework",
              fileName: pack.homework.fileName,
              text: pack.homework.text,
            },
            {
              role: "marking_scheme",
              fileName: pack.marking_scheme.fileName,
              text: pack.marking_scheme.text,
            },
          ],
        }),
      },
      {
        AI: {
          run: async () => ({ response: JSON.stringify(draft) }),
        },
      },
    );
    expect(imported.status, await imported.clone().text()).toBe(201);
    const result = (
      (await imported.json()) as {
        data: { unitId: string; lessonIds: string[]; quizId: string | null };
      }
    ).data;
    expect(result.lessonIds.length).toBe(4);
    expect(result.quizId).toBeTruthy();

    const detail = await call(
      `/api/v1/teacher/courses/${course.id}`,
      teacherUser.token,
    );
    const body = (await detail.json()) as {
      data: {
        title: string;
        units: Array<{ id: string; title: string }>;
        lessons: Array<{ title: string; kind: string; unitId: string }>;
      };
    };
    expect(body.data.title).toContain("Chapter 1");
    expect(body.data.units.some((u) => u.id === result.unitId)).toBe(true);
    const lessons = body.data.lessons.filter((l) => l.unitId === result.unitId);
    expect(lessons.map((l) => l.kind).sort()).toEqual(
      ["assignment", "quiz", "reading", "reading"].sort(),
    );
  });
});
