import {
  getActiveTeacher,
  loadCourseStoreState,
  loginStudent,
  loginTeacher,
  logoutStudent,
  logoutTeacher,
  StudentMutationError,
  TeacherMutationError,
} from "@/data/courses";
import { updatePrototypeState } from "@/lib/prototype-state";

/** Login hint account — seeded in D1 so AiyoQuiz host APIs work. */
export const PROTOTYPE_TEACHER_EMAIL = "teacher@sipnena.test";

export type LocalLoginResult =
  | { kind: "teacher"; redirectTo: "/teacher" }
  | { kind: "student"; redirectTo: string };

export function isPrototypeTeacherEmail(email: string): boolean {
  return email.trim().toLowerCase() === PROTOTYPE_TEACHER_EMAIL;
}

/** Attach local course-store teacher after a real Better Auth sign-in. */
export function syncLocalTeacherPortal(
  email: string,
  password: string,
): void {
  try {
    loginTeacher(email, password);
    logoutStudent();
    updatePrototypeState((prev) => ({ ...prev, role: "teacher" }));
  } catch (err) {
    if (!(err instanceof TeacherMutationError)) throw err;
  }
}

/**
 * Prototype login: match localStorage teacher, then student.
 * Returns null when neither matches so Better Auth can try.
 */
export function tryLocalPortalLogin(
  email: string,
  password: string,
  redirectAfterStudent?: string,
): LocalLoginResult | null {
  try {
    loginTeacher(email, password);
    logoutStudent();
    updatePrototypeState((prev) => ({ ...prev, role: "teacher" }));
    return { kind: "teacher", redirectTo: "/teacher" };
  } catch (err) {
    if (!(err instanceof TeacherMutationError)) throw err;
  }

  try {
    loginStudent(email, password);
    logoutTeacher();
    updatePrototypeState((prev) => ({ ...prev, role: "student" }));
    const dest =
      redirectAfterStudent &&
      redirectAfterStudent.startsWith("/") &&
      redirectAfterStudent !== "/account"
        ? redirectAfterStudent
        : "/courses";
    return { kind: "student", redirectTo: dest };
  } catch (err) {
    if (!(err instanceof StudentMutationError)) throw err;
  }

  return null;
}

export function requireTeacherLocalSession(): boolean {
  return getActiveTeacher() !== null;
}

export function hasTeacherLocalSession(): boolean {
  const store = loadCourseStoreState();
  if (!store.activeTeacherId) return false;
  return store.teachers.some(
    (t) => t.id === store.activeTeacherId && t.status === "active",
  );
}
