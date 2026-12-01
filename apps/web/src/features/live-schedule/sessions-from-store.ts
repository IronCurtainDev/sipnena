import type { CourseStoreState } from "@/data/courses";
import type { LocalizedText } from "@/lib/i18n-common";
import type {
  TeacherLiveChannel,
  TeacherLiveDay,
  TeacherLiveSession,
} from "@/lib/prototype-state";
import { sortUpcomingSessions } from "@/features/student-teachers/upcoming-sessions";
import type { TimetableSession } from "./mock-data";

const DAY_ORDER: TeacherLiveDay[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

function todayDay(now = new Date()): TeacherLiveDay {
  const jsDay = now.getDay();
  return DAY_ORDER[jsDay === 0 ? 6 : jsDay - 1]!;
}

function localizePlain(text: string): LocalizedText {
  return { en: text, si: text, ta: text };
}

function mapChannel(
  channel: TeacherLiveChannel,
): TimetableSession["channel"] {
  if (channel === "YouTube Live") return "YouTube Live";
  if (channel === "Zoom Live") return "Zoom Live";
  return "Microsoft Teams";
}

export function teacherSessionsToTimetable(
  sessions: TeacherLiveSession[],
  store: CourseStoreState,
  now = new Date(),
): TimetableSession[] {
  const today = todayDay(now);
  const upcoming = sortUpcomingSessions(sessions, now);
  return upcoming.map((session, index) => {
    const teacher =
      store.teachers.find((t) => t.id === session.teacherId)?.name ??
      "Teacher";
    return {
      id: session.id,
      day: session.day,
      time: session.time,
      subject: session.subject,
      grade: session.grade,
      localizedTopic: localizePlain(session.topic),
      teacher,
      localizedMedium: localizePlain(session.mediumLabel),
      channel: mapChannel(session.channel),
      isLiveNow: session.day === today && index === 0,
      meetingUrl: session.meetingUrl,
    };
  });
}

export function sessionsForToday(
  sessions: TeacherLiveSession[],
  store: CourseStoreState,
  now = new Date(),
): TimetableSession[] {
  const today = todayDay(now);
  return teacherSessionsToTimetable(sessions, store, now).filter(
    (s) => s.day === today,
  );
}
