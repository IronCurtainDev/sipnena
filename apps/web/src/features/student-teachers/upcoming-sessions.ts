import type {
  TeacherLiveDay,
  TeacherLiveSession,
} from "@/lib/prototype-state";

const DAY_ORDER: TeacherLiveDay[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

/** JS getDay(): 0=Sun … 6=Sat → TeacherLiveDay index Mon-first. */
function todayDayIndex(now = new Date()): number {
  const jsDay = now.getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}

/**
 * Weekly recurring sessions ordered as the next occurrences from today.
 * Same-day sessions keep source time order.
 */
export function sortUpcomingSessions(
  sessions: TeacherLiveSession[],
  now = new Date(),
): TeacherLiveSession[] {
  const today = todayDayIndex(now);
  return [...sessions].sort((a, b) => {
    const aDay = DAY_ORDER.indexOf(a.day);
    const bDay = DAY_ORDER.indexOf(b.day);
    const aOffset = (aDay - today + 7) % 7;
    const bOffset = (bDay - today + 7) % 7;
    if (aOffset !== bOffset) return aOffset - bOffset;
    return a.time.localeCompare(b.time);
  });
}
