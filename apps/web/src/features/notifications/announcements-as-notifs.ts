import type { CourseAnnouncement } from "@repo/contracts";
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

export function announcementsFromApi(
  rows: CourseAnnouncement[],
): NotificationItem[] {
  return rows.map((a) => ({
    id: a.id,
    category: "exam" as const,
    title: "Teacher announcement",
    body: a.message,
    time: formatNotifTime(a.createdAt),
    to: a.courseId ? `/student/courses/${a.courseId}` : "/student",
    sourceLabel: "Announcement",
  }));
}
