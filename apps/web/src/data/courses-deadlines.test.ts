import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addLessonToUnit,
  addUnitToCourse,
  createCourseWithUnits,
  createInlineCourseQuiz,
  createStudentAccount,
  getAllStudentNotifications,
  getCourseDeadlineRows,
  getParentDeadlineNotifications,
  getStudentDeadlineItems,
  grantStudentCourseAccess,
  loadCourseStoreState,
  markLessonCompleted,
  recordStudentQuizAttempt,
  sendDeadlineReminder,
  submitStudentAssignment,
  updateCourseFields,
  updateLessonFields,
} from "./courses";

function installBrowserStorageMock() {
  const store = new Map<string, string>();
  const mockWindow = {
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
  };
  vi.stubGlobal("window", mockWindow);
  vi.stubGlobal("CustomEvent", class {});
}

describe("tuition deadlines and automatic notifications", () => {
  beforeEach(() => {
    installBrowserStorageMock();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-05T10:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("tracks on-time, late, overdue, and due-soon tasks across videos, quizzes, and assignments", () => {
    const courseId = createCourseWithUnits({
      grade: 10,
      subject: "Science",
      medium: "en",
      term: 1,
      title: "O/L Science Revision",
      description: "Weekly tuition class",
      isFree: true,
      priceLkr: null,
      visibility: "assigned",
    });
    vi.advanceTimersByTime(10);
    const unitId = addUnitToCourse(courseId, "Unit 1: Optics");

    vi.advanceTimersByTime(10);
    const videoId = addLessonToUnit(
      courseId,
      unitId,
      "video",
      "Reflection Video",
    );
    updateLessonFields(videoId, { status: "published", dueAt: "2026-12-03" });

    vi.advanceTimersByTime(10);
    const quizLessonId = createInlineCourseQuiz({
      title: "Optics Check Quiz",
      subject: "Science",
      grade: 10,
      courseId,
      unitId,
      prompt: "Angle of incidence equals?",
      options: ["Reflection", "Refraction", "90 deg", "0 deg"],
      correctIndex: 0,
      explanation: "Law of reflection: i = r.",
      dueAt: "2026-12-06",
      status: "published",
    });

    vi.advanceTimersByTime(10);
    const assignId = addLessonToUnit(
      courseId,
      unitId,
      "assignment",
      "Ray Diagrams HW",
    );
    updateLessonFields(assignId, {
      status: "published",
      dueAt: "2026-12-04",
      items: [
        {
          id: "asg-1",
          type: "assignment",
          instructions: "Draw concave mirror diagrams",
          dueAt: "2026-12-04",
          maxScore: 10,
        },
      ],
    });
    updateCourseFields(courseId, { status: "published" });

    vi.advanceTimersByTime(10);
    const onTimeStu = createStudentAccount({
      name: "Nethmi",
      email: "nethmi@test.lk",
      password: "password123",
      grade: 10,
      medium: "en",
    });
    vi.advanceTimersByTime(10);
    const lateStu = createStudentAccount({
      name: "Kasun",
      email: "kasun@test.lk",
      password: "password123",
      grade: 10,
      medium: "en",
    });

    grantStudentCourseAccess(courseId, onTimeStu);
    grantStudentCourseAccess(courseId, lateStu);

    // Nethmi completes video on Dec 2 (on time), quiz on Dec 5 (on time), assignment on Dec 5 (late).
    vi.setSystemTime(new Date("2026-12-02T14:00:00Z"));
    markLessonCompleted(onTimeStu, courseId, videoId);
    vi.setSystemTime(new Date("2026-12-05T10:00:00Z"));
    const quizId = loadCourseStoreState().lessons.find(
      (l) => l.id === quizLessonId,
    )?.quizId;
    recordStudentQuizAttempt(onTimeStu, courseId, quizLessonId, {
      quizId: quizId!,
      score: 1,
      total: 1,
      answers: [0],
    });
    submitStudentAssignment({
      lessonId: assignId,
      courseId,
      studentId: onTimeStu,
      textAnswer: "Completed ray diagrams",
      maxScore: 10,
    });

    const nowMs = new Date("2026-12-05T12:00:00Z").getTime();
    const state = loadCourseStoreState();

    const nethmiItems = getStudentDeadlineItems(state, onTimeStu, nowMs);
    expect(nethmiItems.find((i) => i.lessonId === videoId)?.status).toBe(
      "completed-on-time",
    );
    expect(nethmiItems.find((i) => i.lessonId === quizLessonId)?.status).toBe(
      "completed-on-time",
    );
    expect(nethmiItems.find((i) => i.lessonId === assignId)?.status).toBe(
      "completed-late",
    );

    // Kasun has missed video (Dec 3) and assignment (Dec 4), and quiz is due soon (Dec 6).
    const kasunItems = getStudentDeadlineItems(state, lateStu, nowMs);
    expect(kasunItems.find((i) => i.lessonId === videoId)?.status).toBe(
      "overdue",
    );
    expect(kasunItems.find((i) => i.lessonId === assignId)?.status).toBe(
      "overdue",
    );
    expect(kasunItems.find((i) => i.lessonId === quizLessonId)?.status).toBe(
      "due-soon",
    );

    // Automatic system notifications for Kasun & parent alerts.
    const kasunNotifs = getAllStudentNotifications(state, lateStu, nowMs);
    expect(
      kasunNotifs.filter((n) => n.kind === "deadline-missed"),
    ).toHaveLength(2);
    expect(
      kasunNotifs.filter((n) => n.kind === "deadline-upcoming"),
    ).toHaveLength(1);

    const parentAlerts = getParentDeadlineNotifications(
      state,
      [lateStu],
      nowMs,
    );
    expect(parentAlerts).toHaveLength(2);
    expect(parentAlerts.every((n) => n.source === "system")).toBe(true);

    // Teacher deadline tracker rows + manual reminder dispatch.
    const rows = getCourseDeadlineRows(state, courseId, nowMs);
    const assignRow = rows.find((r) => r.lesson.id === assignId);
    expect(assignRow?.counts).toEqual({
      onTime: 0,
      late: 1,
      overdue: 1,
      pending: 0,
      total: 2,
    });
    expect(assignRow?.missingStudents.map((s) => s.id)).toEqual([lateStu]);

    const sent = sendDeadlineReminder({
      studentIds: [lateStu],
      courseId,
      lessonId: assignId,
      lessonTitle: "Ray Diagrams HW",
      courseTitle: "O/L Science Revision",
      dueAt: "2026-12-04",
    });
    expect(sent).toBe(1);

    const updatedNotifs = getAllStudentNotifications(
      loadCourseStoreState(),
      lateStu,
      nowMs,
    );
    expect(
      updatedNotifs.some(
        (n) => n.kind === "teacher-reminder" && n.lessonId === assignId,
      ),
    ).toBe(true);
  });
});
