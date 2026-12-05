import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addLessonToUnit,
  addUnitToCourse,
  createCourseWithUnits,
  createInlineCourseQuiz,
  createStudentAccount,
  grantStudentCourseAccess,
  loadCourseStoreState,
  recordStudentQuizAttempt,
  sendDeadlineReminder,
  updateCourseFields,
  updateLessonFields,
} from "@/data/courses";
import { buildParentIssuesReport } from "./child-issues";

function installBrowserStorageMock() {
  const store = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => {
        store.clear();
      },
    },
    dispatchEvent: () => true,
  });
  vi.stubGlobal("CustomEvent", class {});
}

describe("parent issues report", () => {
  beforeEach(() => {
    installBrowserStorageMock();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-05T10:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("collects overdue deadlines, low quiz scores, wrong questions, and teacher reminders", () => {
    const courseId = createCourseWithUnits({
      grade: 8,
      subject: "Science",
      medium: "en",
      term: 1,
      title: "Grade 8 Science",
      description: "",
      isFree: true,
      priceLkr: null,
      visibility: "assigned",
    });
    vi.advanceTimersByTime(10);
    const unitId = addUnitToCourse(courseId, "Unit 1");
    vi.advanceTimersByTime(10);
    const videoId = addLessonToUnit(courseId, unitId, "video", "Optics Video");
    updateLessonFields(videoId, { status: "published", dueAt: "2026-12-02" });
    vi.advanceTimersByTime(10);
    const quizLessonId = createInlineCourseQuiz({
      title: "Optics Quiz",
      subject: "Science",
      grade: 8,
      courseId,
      unitId,
      prompt: "Law of reflection?",
      options: ["i = r", "i > r", "i < r", "none"],
      correctIndex: 0,
      explanation: "Angles are equal.",
      status: "published",
    });
    updateCourseFields(courseId, { status: "published" });

    vi.advanceTimersByTime(10);
    const stuId = createStudentAccount({
      name: "Kasun",
      email: "k@test.lk",
      password: "password123",
      grade: 8,
      medium: "en",
    });
    grantStudentCourseAccess(courseId, stuId);

    const quizId = loadCourseStoreState().lessons.find(
      (l) => l.id === quizLessonId,
    )?.quizId;
    recordStudentQuizAttempt(stuId, courseId, quizLessonId, {
      quizId: quizId!,
      score: 0,
      total: 1,
      answers: [1],
    });
    sendDeadlineReminder({
      studentIds: [stuId],
      courseId,
      lessonId: videoId,
      lessonTitle: "Optics Video",
      courseTitle: "Grade 8 Science",
      dueAt: "2026-12-02",
    });

    const state = loadCourseStoreState();
    const child = state.students.find((s) => s.id === stuId)!;
    const report = buildParentIssuesReport(
      state,
      [child],
      new Date("2026-12-05T12:00:00Z").getTime(),
    );

    expect(report.counts.overdue).toBe(1);
    expect(report.counts.quiz).toBe(1);
    expect(report.counts.reminder).toBe(1);
    expect(report.mistakes).toHaveLength(1);
    expect(report.mistakes[0]?.wrongAnswer).toBe("i > r");
  });
});
