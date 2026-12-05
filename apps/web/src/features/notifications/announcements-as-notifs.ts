import {
  announcementsForStudent,
  pickLocalized,
  type CourseStoreState,
} from "@/data/courses";
import type { NotificationItem } from "./strings";

export function announcementsAsNotifications(
  store: CourseStoreState,
  studentId: string,
): NotificationItem[] {
  return announcementsForStudent(store, studentId).map((a) => {
    const course = a.courseId
      ? store.courses.find((c) => c.id === a.courseId)
      : undefined;
    const title = "Teacher announcement";
    const time = new Date(a.createdAt);
    const timeLabel = Number.isFinite(time.getTime())
      ? time.toLocaleString("en-GB", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      : a.createdAt;
    const body = pickLocalized(a.message);
    const courseTitle = course ? pickLocalized(course.title) : "";
    return {
      id: a.id,
      category: "exam" as const,
      title,
      body: courseTitle ? `${courseTitle}: ${body}` : body,
      time: timeLabel,
      to: a.courseId ? `/courses/${a.courseId}` : "/home",
    };
  });
}
