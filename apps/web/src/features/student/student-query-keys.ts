export const studentKeys = {
  all: ["student"] as const,
  me: () => [...studentKeys.all, "me"] as const,
  catalog: (filters?: Record<string, string | number | null | undefined>) =>
    [...studentKeys.all, "catalog", filters ?? {}] as const,
  enrollments: () => [...studentKeys.all, "enrollments"] as const,
  course: (courseId: string) =>
    [...studentKeys.all, "course", courseId] as const,
  progress: (courseId?: string | null) =>
    [...studentKeys.all, "progress", courseId ?? "all"] as const,
  announcements: (courseId?: string | null) =>
    [...studentKeys.all, "announcements", courseId ?? "all"] as const,
  doubts: (courseId?: string | null) =>
    [...studentKeys.all, "doubts", courseId ?? "all"] as const,
  submissions: (courseId?: string | null) =>
    [...studentKeys.all, "submissions", courseId ?? "all"] as const,
  liveSessions: (courseId?: string | null) =>
    [...studentKeys.all, "live-sessions", courseId ?? "all"] as const,
  quiz: (quizId: string) => [...studentKeys.all, "quiz", quizId] as const,
  teachers: (filters?: Record<string, string | number | null | undefined>) =>
    [...studentKeys.all, "teachers", filters ?? {}] as const,
  teacher: (teacherId: string) =>
    [...studentKeys.all, "teacher", teacherId] as const,
};
