import {
  announcementsForStudent,
  getAllStudentNotifications,
  pickLocalized,
  type CourseStoreState,
} from "@/data/courses";
import type { NotificationItem } from "./strings";

function formatNotifTime(iso: string): string {
  const time = new Date(iso);
  return Number.isFinite(time.getTime())
    ? time.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : iso;
}

export function deadlinesAsNotifications(
  store: CourseStoreState,
  studentId: string,
): NotificationItem[] {
  return getAllStudentNotifications(store, studentId).map((n) => ({
    id: n.id,
    category: "deadlines" as const,
    title: n.title,
    body: n.message,
    time:
      n.kind === "deadline-missed" && n.dueAt
        ? `Deadline: ${n.dueAt.slice(0, 10)}`
        : formatNotifTime(n.createdAt),
    to: `/student/courses/${n.courseId}/lesson`,
    search: { lessonId: n.lessonId },
    sourceLabel:
      n.source === "system" ? "Automatic system alert" : "Teacher reminder",
    urgent: n.kind === "deadline-missed" || n.kind === "teacher-reminder",
  }));
}

export function announcementsAsNotifications(
  store: CourseStoreState,
  studentId: string,
): NotificationItem[] {
  return announcementsForStudent(store, studentId).map((a) => {
    const course = a.courseId
      ? store.courses.find((c) => c.id === a.courseId)
      : undefined;
    const body = pickLocalized(a.message);
    const courseTitle = course ? pickLocalized(course.title) : "";
    return {
      id: a.id,
      category: "exam" as const,
      title: "Teacher announcement",
      body: courseTitle ? `${courseTitle}: ${body}` : body,
      time: formatNotifTime(a.createdAt),
      to: a.courseId ? `/student/courses/${a.courseId}` : "/student",
      sourceLabel: "Announcement",
    };
  });
}
