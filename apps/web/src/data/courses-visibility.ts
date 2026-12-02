import type { CourseStoreState } from "./course-types";
import { studentHasCourseAccess } from "./courses-selectors";

/** Public courses are open to any signed-in student; assigned ones need an explicit teacher enrollment. */
export function studentCanAccessCourse(
  state: CourseStoreState,
  courseId: string,
  studentId: string,
): boolean {
  if (!courseId || !studentId) return false;
  const course = state.courses.find((c) => c.id === courseId);
  if (!course) return false;
  if (course.visibility !== "assigned") return true;
  return studentHasCourseAccess(state, courseId, studentId);
}

/** Assigned courses stay hidden from students the teacher has not added. */
export function isCourseVisibleToStudent(
  state: CourseStoreState,
  courseId: string,
  studentId: string,
): boolean {
  const course = state.courses.find((c) => c.id === courseId);
  if (!course) return false;
  if (course.visibility !== "assigned") return true;
  return (
    Boolean(studentId) && studentHasCourseAccess(state, courseId, studentId)
  );
}
