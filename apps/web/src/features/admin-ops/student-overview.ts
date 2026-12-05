import {
  getCourseProgressPercent,
  getStudentDeadlineItems,
  getStudentEnrollments,
  getStudentLastActiveAt,
  getStudentProgressEntries,
  getStudentQuizAttempts,
  type CourseStoreState,
} from "@/data/courses";

export interface StudentSummary {
  classes: number;
  progress: number | null;
  lastActive?: string;
  inactiveDays: number | null;
  avgQuiz: number | null;
  atRisk: boolean;
}

export function summarizeStudent(
  store: CourseStoreState,
  studentId: string,
): StudentSummary {
  const entries = getStudentProgressEntries(store, studentId);
  const courseIds = new Set([
    ...getStudentEnrollments(store, studentId).map((row) => row.courseId),
    ...entries.map((row) => row.courseId),
  ]);

  let completed = 0;
  let total = 0;
  for (const courseId of courseIds) {
    const course = getCourseProgressPercent(store, studentId, courseId);
    completed += course.completed;
    total += course.total;
  }

  const attempts = getStudentQuizAttempts(store, studentId);
  const avgQuiz = attempts.length
    ? Math.round(
        (attempts.reduce((sum, a) => sum + a.score / Math.max(1, a.total), 0) /
          attempts.length) *
          100,
      )
    : null;
  const lastActive = getStudentLastActiveAt(store, studentId);
  const inactiveDays = lastActive
    ? Math.floor((Date.now() - new Date(lastActive).getTime()) / 86400000)
    : null;
  const overdueCount = getStudentDeadlineItems(store, studentId).filter(
    (item) => item.status === "overdue",
  ).length;
  const atRisk =
    overdueCount > 0 ||
    inactiveDays === null ||
    inactiveDays >= 7 ||
    (avgQuiz !== null && avgQuiz < 50);

  return {
    classes: store.classes.filter((row) => row.studentIds.includes(studentId))
      .length,
    progress: total ? Math.round((completed / total) * 100) : null,
    lastActive,
    inactiveDays,
    avgQuiz,
    atRisk,
  };
}
