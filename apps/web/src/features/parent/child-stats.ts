import {
  computeStudentLearningStats,
  pickLocalized,
  type CourseStoreState,
  type StudentAccount,
} from "@/data/courses";
import {
  getLinksForGuardian,
  type GuardianRelationship,
  type ParentGuardianLink,
} from "@/data/parent-guardian-links";
import type { AppLanguage } from "@/lib/language";

export interface ParentChildStats {
  enrolledCourses: number;
  lessonsCompleted: number;
  quizAttempts: number;
}

export interface LinkedChildRow {
  child: StudentAccount;
  relationship: GuardianRelationship;
}

export function getParentChildStats(
  store: CourseStoreState,
  studentId: string,
): ParentChildStats {
  const enrolledCourses = store.enrollments.filter(
    (e) => e.studentId === studentId,
  ).length;
  const learning = computeStudentLearningStats(store, studentId);
  return {
    enrolledCourses,
    lessonsCompleted: learning.completedLessons,
    quizAttempts: learning.quizAttemptsCount,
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
  lang: AppLanguage,
): string {
  const lesson = store.lessons.find((l) => l.id === lessonId);
  if (!lesson) return lessonId;
  return pickLocalized(lesson.title, lang) || lessonId;
}
