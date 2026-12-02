import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addStudentToClass,
  assignCourseToClasses,
  createCourseWithUnits,
  createStudentAccount,
  createTeacher,
  createTeacherClass,
  enrollActiveStudentInCourse,
  grantStudentCourseAccess,
  loadCourseStoreState,
  makeLocalized,
  revokeStudentCourseAccess,
  setActiveStudentId,
  setActiveTeacherId,
  setCourseStudentPermissions,
  studentHasCourseAccess,
  updateCourseFields,
} from "./courses";
import { buildCatalogCourses } from "@/features/courses/courses-adapter";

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

describe("teacher course access permissions", () => {
  beforeEach(() => {
    installBrowserStorageMock();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
  });

  it("allows only students with teacher-granted permission to view and enroll in a course", () => {
    const teacherId = createTeacher({
      name: "Ms. Silva",
      email: "silva@example.com",
      password: "password123",
      subjects: ["Science"],
    });
    setActiveTeacherId(teacherId);

    vi.advanceTimersByTime(10);
    const courseA = createCourseWithUnits({
      grade: 8,
      subject: "Science",
      medium: "en",
      term: 2,
      title: makeLocalized("Grade 8 Light"),
      description: makeLocalized("Optics"),
      isFree: true,
      priceLkr: null,
      visibility: "assigned",
    });
    updateCourseFields(courseA, { status: "published" });

    vi.advanceTimersByTime(10);
    const courseB = createCourseWithUnits({
      grade: 8,
      subject: "Mathematics",
      medium: "en",
      term: 2,
      title: makeLocalized("Grade 8 Algebra"),
      description: makeLocalized("Equations"),
      isFree: true,
      priceLkr: null,
    });
    updateCourseFields(courseB, { status: "published" });

    vi.advanceTimersByTime(10);
    const stu1 = createStudentAccount({
      name: "Amaya",
      email: "amaya@example.com",
      password: "password123",
      grade: 8,
      medium: "en",
    });

    vi.advanceTimersByTime(10);
    const stu2 = createStudentAccount({
      name: "Bhanuka",
      email: "bhanuka@example.com",
      password: "password123",
      grade: 8,
      medium: "en",
    });

    // The assigned course stays hidden; the public course is listed for everyone.
    setActiveStudentId(stu1);
    const beforeCatalog = buildCatalogCourses(loadCourseStoreState(), "en");
    expect(beforeCatalog.map((c) => c.id)).toEqual([courseB]);
    expect(beforeCatalog.every((c) => !c.isAssigned)).toBe(true);
    expect(() => enrollActiveStudentInCourse(courseA)).toThrow(
      /not granted you access/i,
    );

    // A different teacher cannot grant access to Teacher Silva's course
    vi.advanceTimersByTime(10);
    const otherTeacher = createTeacher({
      name: "Mr. Fernando",
      email: "fernando@example.com",
      password: "password123",
      subjects: ["ICT"],
    });
    setActiveTeacherId(otherTeacher);
    expect(() => grantStudentCourseAccess(courseA, stu1)).toThrow(
      /Only the course owner teacher/i,
    );

    // Course owner grants Amaya access to the assigned courseA.
    setActiveTeacherId(teacherId);
    grantStudentCourseAccess(courseA, stu1);
    const stateAfterGrant = loadCourseStoreState();
    expect(studentHasCourseAccess(stateAfterGrant, courseA, stu1)).toBe(true);
    expect(studentHasCourseAccess(stateAfterGrant, courseB, stu1)).toBe(false);
    expect(studentHasCourseAccess(stateAfterGrant, courseA, stu2)).toBe(false);

    // Amaya can enroll in courseA, not courseB
    setActiveStudentId(stu1);
    const amayaCatalog = buildCatalogCourses(loadCourseStoreState(), "en");
    expect(amayaCatalog.find((c) => c.id === courseA)?.isAssigned).toBe(true);
    expect(amayaCatalog.find((c) => c.id === courseB)?.isAssigned).toBe(false);
    expect(() => enrollActiveStudentInCourse(courseA)).not.toThrow();
    // Public courses can be joined without teacher approval.
    expect(() => enrollActiveStudentInCourse(courseB)).not.toThrow();

    // Bhanuka still cannot enroll in the assigned course.
    setActiveStudentId(stu2);
    expect(() => enrollActiveStudentInCourse(courseA)).toThrow(
      /not granted you access/i,
    );
    expect(() => enrollActiveStudentInCourse(courseB)).not.toThrow();

    // Revoking Amaya's access removes her ability to enroll/open courseA
    setActiveTeacherId(teacherId);
    revokeStudentCourseAccess(courseA, stu1);
    expect(studentHasCourseAccess(loadCourseStoreState(), courseA, stu1)).toBe(
      false,
    );
    setActiveStudentId(stu1);
    expect(
      buildCatalogCourses(loadCourseStoreState(), "en").every(
        (c) => !c.isAssigned,
      ),
    ).toBe(true);
  });

  it("supports class assignment and individual revocation without affecting classmates", () => {
    const teacherId = createTeacher({
      name: "Mr. Perera",
      email: "perera@example.com",
      password: "password123",
      subjects: ["Science"],
    });
    setActiveTeacherId(teacherId);

    vi.advanceTimersByTime(10);
    const clsId = createTeacherClass({
      name: "8A Tuition",
      grade: 8,
      medium: "si",
      year: 2026,
    });

    vi.advanceTimersByTime(10);
    const s1 = addStudentToClass(clsId, {
      name: "Kavindu",
      grade: 8,
      medium: "si",
    });
    vi.advanceTimersByTime(10);
    const s2 = addStudentToClass(clsId, {
      name: "Nethmi",
      grade: 8,
      medium: "si",
    });

    vi.advanceTimersByTime(10);
    const courseId = createCourseWithUnits({
      grade: 8,
      subject: "Science",
      medium: "si",
      term: 2,
      title: makeLocalized("Science Class"),
      description: makeLocalized(""),
      isFree: true,
      priceLkr: null,
    });
    updateCourseFields(courseId, { status: "published" });

    assignCourseToClasses({
      courseId,
      classIds: [clsId],
      startAt: "2026-12-01",
      unitDueDates: {},
    });

    let state = loadCourseStoreState();
    expect(studentHasCourseAccess(state, courseId, s1)).toBe(true);
    expect(studentHasCourseAccess(state, courseId, s2)).toBe(true);

    // Revoke only s2; s1 retains access
    setCourseStudentPermissions(courseId, [s1]);
    state = loadCourseStoreState();
    expect(studentHasCourseAccess(state, courseId, s1)).toBe(true);
    expect(studentHasCourseAccess(state, courseId, s2)).toBe(false);

    // Adding a new student to the assigned class grants them access
    vi.advanceTimersByTime(10);
    const s3 = addStudentToClass(clsId, {
      name: "Tharushi",
      grade: 8,
      medium: "si",
    });
    state = loadCourseStoreState();
    expect(studentHasCourseAccess(state, courseId, s3)).toBe(true);
  });
});
