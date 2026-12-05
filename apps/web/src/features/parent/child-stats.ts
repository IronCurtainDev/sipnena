import {
  computeStudentLearningStats,
  getCourseProgressPercent,
  getStudentDeadlineItems,
  pickLocalized,
  studentHasCourseAccess,
  type CourseStoreState,
  type StudentAccount,
} from "@/data/courses";
import {
  getLinksForGuardian,
  type GuardianRelationship,
  type ParentGuardianLink,
} from "@/data/parent-guardian-links";

export interface ParentCourseProgressRow {
  courseId: string;
  title: string;
  completed: number;
  total: number;
  percent: number;
}

export interface ParentChildStats {
  enrolledCourses: number;
  lessonsCompleted: number;
  quizAttempts: number;
  overdueCount: number;
  upcomingCount: number;
  courseProgress: ParentCourseProgressRow[];
}

export interface LinkedChildRow {
  child: StudentAccount;
  relationship: GuardianRelationship;
}

export function getParentChildStats(
  store: CourseStoreState,
  studentId: string,
): ParentChildStats {
  const enrolledCoursesList = store.courses.filter(
    (c) =>
      c.status === "published" &&
      studentHasCourseAccess(store, c.id, studentId),
  );
  const courseProgress: ParentCourseProgressRow[] = enrolledCoursesList.map(
    (course) => {
      const progress = getCourseProgressPercent(store, studentId, course.id);
      return {
        courseId: course.id,
        title: pickLocalized(course.title),
        ...progress,
      };
    },
  );
  const learning = computeStudentLearningStats(store, studentId);
  const deadlines = getStudentDeadlineItems(store, studentId);
  const overdueCount = deadlines.filter((d) => d.status === "overdue").length;
  const upcomingCount = deadlines.filter(
    (d) => d.status === "due-soon" || d.status === "upcoming",
  ).length;
  const enrollmentCount = Math.max(
    enrolledCoursesList.length,
    store.enrollments.filter((e) => e.studentId === studentId).length,
  );
  return {
    enrolledCourses: enrollmentCount,
    lessonsCompleted: learning.completedLessons,
    quizAttempts: learning.quizAttemptsCount,
    overdueCount,
    upcomingCount,
    courseProgress,
  };
}

/** Children linked to this guardian only (many-to-many join). */
export function resolveGuardianChildren(
  store: CourseStoreState,
  links: ParentGuardianLink[],
  guardianId: string,
): LinkedChildRow[] {
  const byId = new Map(store.students.map((s) => [s.id, s]));
  return getLinksForGuardian(links, guardianId)
    .map((link) => {
      const child = byId.get(link.studentId);
      return child ? { child, relationship: link.relationship } : null;
    })
    .filter((row): row is LinkedChildRow => Boolean(row));
}

export function resolveLessonTitle(
  store: CourseStoreState,
  lessonId: string,
): string {
  const lesson = store.lessons.find((l) => l.id === lessonId);
  if (!lesson) return lessonId;
  return pickLocalized(lesson.title) || lessonId;
}
