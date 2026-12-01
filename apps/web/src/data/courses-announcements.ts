import type { ClassAnnouncement, CourseStoreState } from "./course-types";
import { studentHasCourseAccess } from "./courses-selectors";

/** Announcements visible to a student via enrollment or class membership. */
export function announcementsForStudent(
  state: CourseStoreState,
  studentId: string,
): ClassAnnouncement[] {
  if (!studentId) return [];
  const classIds = new Set(
    state.classes
      .filter((c) => c.studentIds.includes(studentId))
      .map((c) => c.id),
  );
  return state.announcements.filter((a) => {
    if (a.courseId && studentHasCourseAccess(state, a.courseId, studentId)) {
      return true;
    }
    return classIds.has(a.classId);
  });
}
