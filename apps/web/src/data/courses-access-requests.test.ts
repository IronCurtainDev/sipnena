import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  approveCourseAccessRequest,
  createCourseWithUnits,
  createStudentAccount,
  createTeacher,
  enrollActiveStudentInCourse,
  getActiveStudent,
  getStudentCourseRequestStatus,
  loadCourseStoreState,
  loginStudent,
  loginTeacher,
  makeLocalized,
  rejectCourseAccessRequest,
  requestCourseAccess,
  setActiveStudentId,
  setActiveTeacherId,
  studentHasCourseAccess,
  updateCourseFields,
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

describe("student course access requests", () => {
  beforeEach(() => {
    installBrowserStorageMock();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
  });

  it("grants access when approved and blocks access when rejected", () => {
    const teacherId = createTeacher({
      name: "Ms. Jayasinghe",
      email: "jaya@example.com",
      password: "password123",
      subjects: ["Science"],
    });
    setActiveTeacherId(teacherId);

    vi.advanceTimersByTime(10);
    const courseX = createCourseWithUnits({
      grade: 8,
      subject: "Science",
      medium: "en",
      term: 2,
      title: makeLocalized("Course X"),
      description: makeLocalized(""),
      isFree: true,
      priceLkr: null,
      visibility: "assigned",
    });
    updateCourseFields(courseX, { status: "published" });

    vi.advanceTimersByTime(10);
    const courseA = createCourseWithUnits({
      grade: 8,
      subject: "Mathematics",
      medium: "en",
      term: 2,
      title: makeLocalized("Course A"),
      description: makeLocalized(""),
      isFree: true,
      priceLkr: null,
      visibility: "assigned",
    });
    updateCourseFields(courseA, { status: "published" });

    vi.advanceTimersByTime(10);
    const stuId = createStudentAccount({
      name: "Dilshan",
      email: "dilshan@example.com",
      password: "password123",
      grade: 8,
      medium: "en",
    });

    setActiveStudentId(stuId);
    const reqX = requestCourseAccess(courseX, stuId);
    vi.advanceTimersByTime(10);
    const reqA = requestCourseAccess(courseA, stuId);

    expect(
      getStudentCourseRequestStatus(loadCourseStoreState(), courseX, stuId),
    ).toBe("pending");
    expect(() => enrollActiveStudentInCourse(courseX)).toThrow(
      /not granted you access/i,
    );

    setActiveTeacherId(teacherId);
    approveCourseAccessRequest(reqX.id);
    rejectCourseAccessRequest(reqA.id);

    const state = loadCourseStoreState();
    expect(studentHasCourseAccess(state, courseX, stuId)).toBe(true);
    expect(studentHasCourseAccess(state, courseA, stuId)).toBe(false);
    expect(getStudentCourseRequestStatus(state, courseA, stuId)).toBe(
      "rejected",
    );

    setActiveStudentId(stuId);
    expect(() => enrollActiveStudentInCourse(courseX)).not.toThrow();
    expect(() => enrollActiveStudentInCourse(courseA)).toThrow(
      /not granted you access/i,
    );
    expect(() => requestCourseAccess(courseA, stuId)).toThrow(/declined/i);
  });

  it("provides default sample teacher and student test accounts", () => {
    const teacher = loginTeacher("teacher@sipnena.test", "password123");
    expect(teacher.id).toBe("tt-test-default");

    const student = loginStudent("student@sipnena.test", "password123");
    expect(student.id).toBe("stu-test-default");
    expect(getActiveStudent()?.email).toBe("student@sipnena.test");
  });
});
