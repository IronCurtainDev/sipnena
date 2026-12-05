export interface TimetableSession {
  id: string;
  day: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
  time: string;
  subject: string;
  grade: number;
  topic: string;
  teacher: string;
  mediumLabel: string;
  channel: "Zoom Live" | "YouTube Live" | "Microsoft Teams";
  isLiveNow?: boolean;
  meetingUrl?: string;
}

export interface RecordedSession {
  id: string;
  title: string;
  subject: string;
  teacher: string;
  grade: number;
  recordedOn: string;
  duration: string;
}

export const WEEKLY_TIMETABLE: TimetableSession[] = [];

export const PAST_RECORDINGS: RecordedSession[] = [];
