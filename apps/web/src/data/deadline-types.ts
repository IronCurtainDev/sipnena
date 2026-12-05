export type DeadlineNotificationKind =
  "deadline-upcoming" | "deadline-missed" | "teacher-reminder";

export interface DeadlineNotification {
  id: string;
  studentId: string;
  courseId: string;
  lessonId: string;
  kind: DeadlineNotificationKind;
  title: string;
  message: string;
  dueAt?: string;
  createdAt: string;
  source: "system" | "teacher";
  notifyParent?: boolean;
}

export function normalizeDeadlineNotifications(
  raw: unknown,
): DeadlineNotification[] {
  if (!Array.isArray(raw)) return [];
  const out: DeadlineNotification[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const r = item as Record<string, unknown>;
    if (
      typeof r.id !== "string" ||
      typeof r.studentId !== "string" ||
      typeof r.courseId !== "string" ||
      typeof r.lessonId !== "string"
    ) {
      continue;
    }
    const kind: DeadlineNotificationKind =
      r.kind === "deadline-missed" ||
      r.kind === "deadline-upcoming" ||
      r.kind === "teacher-reminder"
        ? r.kind
        : "teacher-reminder";
    out.push({
      id: r.id,
      studentId: r.studentId,
      courseId: r.courseId,
      lessonId: r.lessonId,
      kind,
      title: typeof r.title === "string" ? r.title : "Deadline reminder",
      message: typeof r.message === "string" ? r.message : "",
      dueAt: typeof r.dueAt === "string" ? r.dueAt : undefined,
      createdAt:
        typeof r.createdAt === "string"
          ? r.createdAt
          : new Date().toISOString(),
      source: r.source === "system" ? "system" : "teacher",
      notifyParent: r.notifyParent !== false,
    });
  }
  return out;
}
