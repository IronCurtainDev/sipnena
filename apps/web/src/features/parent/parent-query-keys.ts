export const parentKeys = {
  all: ["parent"] as const,
  me: () => [...parentKeys.all, "me"] as const,
  childCourses: (studentUserId: string) =>
    [...parentKeys.all, "child-courses", studentUserId] as const,
  childReport: (studentUserId: string, courseId?: string | null) =>
    [
      ...parentKeys.all,
      "child-report",
      studentUserId,
      courseId ?? "all",
    ] as const,
  linkRequests: () => [...parentKeys.all, "link-requests"] as const,
};
