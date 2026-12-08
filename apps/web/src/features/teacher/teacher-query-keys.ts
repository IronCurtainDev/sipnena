export const teacherKeys = {
  all: ["teacher"] as const,
  me: () => [...teacherKeys.all, "me"] as const,
  courses: (filters?: { search?: string; status?: string }) =>
    [...teacherKeys.all, "courses", filters ?? {}] as const,
  course: (courseId: string) =>
    [...teacherKeys.all, "course", courseId] as const,
  enrollments: (courseId: string) =>
    [...teacherKeys.course(courseId), "enrollments"] as const,
  accessRequests: (courseId: string) =>
    [...teacherKeys.course(courseId), "access-requests"] as const,
  submissions: (courseId: string) =>
    [...teacherKeys.course(courseId), "submissions"] as const,
  progress: (courseId: string) =>
    [...teacherKeys.course(courseId), "progress"] as const,
  studentsOverview: (courseId: string) =>
    [...teacherKeys.course(courseId), "students-overview"] as const,
  studentDetail: (courseId: string, studentUserId: string) =>
    [...teacherKeys.course(courseId), "student-detail", studentUserId] as const,
  doubts: (courseId: string) =>
    [...teacherKeys.course(courseId), "doubts"] as const,
  announcements: (courseId?: string | null) =>
    [...teacherKeys.all, "announcements", courseId ?? "all"] as const,
  quizzes: (filters?: { courseId?: string | null }) =>
    [...teacherKeys.all, "quizzes", filters ?? {}] as const,
  quiz: (quizId: string) => [...teacherKeys.all, "quiz", quizId] as const,
  liveSessions: (courseId?: string | null) =>
    [...teacherKeys.all, "live-sessions", courseId ?? "all"] as const,
  classes: () => [...teacherKeys.all, "classes"] as const,
};
