import {
  announcementsForStudent,
  pickLocalized,
  type CourseStoreState,
} from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import type { NotificationItem } from "./strings";

export function announcementsAsNotifications(
  store: CourseStoreState,
  studentId: string,
  lang: AppLanguage,
): NotificationItem[] {
  return announcementsForStudent(store, studentId).map((a) => {
    const course = a.courseId
      ? store.courses.find((c) => c.id === a.courseId)
      : undefined;
    const title =
      lang === "si"
        ? "ගුරු නිවේදනය"
        : lang === "ta"
          ? "ஆசிரியர் அறிவிப்பு"
          : "Teacher announcement";
    const time = new Date(a.createdAt);
    const timeLabel = Number.isFinite(time.getTime())
      ? time.toLocaleString(
          lang === "si" ? "si-LK" : lang === "ta" ? "ta-LK" : "en-GB",
          { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
        )
      : a.createdAt;
    const body = pickLocalized(a.message, lang);
    const courseTitle = course ? pickLocalized(course.title, lang) : "";
    return {
      id: a.id,
      category: "exam" as const,
      localizedTitle: { en: title, si: title, ta: title },
      localizedBody: {
        en: courseTitle ? `${courseTitle}: ${body}` : body,
        si: courseTitle ? `${courseTitle}: ${body}` : body,
        ta: courseTitle ? `${courseTitle}: ${body}` : body,
      },
      localizedTime: { en: timeLabel, si: timeLabel, ta: timeLabel },
      to: a.courseId ? `/courses/${a.courseId}` : "/home",
    };
  });
}
