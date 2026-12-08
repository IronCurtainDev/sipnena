import type { CourseLiveSession, CourseDetail } from "@repo/contracts";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { TimetableSession } from "./mock-data";

const DAY_ORDER = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function dayLabel(date: Date): TimetableSession["day"] {
  return DAY_ORDER[date.getDay()] ?? "Mon";
}

function timeLabel(date: Date): string {
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function liveSessionsToTimetable(
  sessions: CourseLiveSession[],
  coursesById: Map<string, CourseDetail>,
  now = new Date(),
): TimetableSession[] {
  const upcoming = [...sessions].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );

  return upcoming.map((session) => {
    const start = new Date(session.startsAt);
    const end = session.endsAt ? new Date(session.endsAt) : start;
    const course = session.courseId
      ? coursesById.get(session.courseId)
      : undefined;
    const isLiveNow = start <= now && end >= now;
    const url = session.meetingUrl ?? undefined;
    const channel: TimetableSession["channel"] = url?.includes("youtube")
      ? "YouTube Live"
      : url?.includes("zoom")
        ? "Zoom Live"
        : "Microsoft Teams";

    return {
      id: session.id,
      day: dayLabel(start),
      time: timeLabel(start),
      subject: course ? formatSubject("en", course.subject) : "Live class",
      grade: course?.grade ?? 8,
      topic: session.title,
      teacher: "Teacher",
      mediumLabel: course ? formatGrade("en", course.grade) : "",
      channel,
      isLiveNow,
      meetingUrl: url,
    };
  });
}
