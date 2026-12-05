import type { TimetableSession } from "./mock-data";

export interface LiveScheduleCopy {
  timetablePageTitle: string;
  livePageTitle: string;
  liveNowBadge: string;
  nextQaPrefix: string;
  watchingCount: string;
  lowDataSupported: string;
  joinMockPlayerBtn: string;
  zoomBtn: string;
  youtubeBtn: string;
  zoomToast: string;
  youtubeToast: string;
  tabLive: string;
  tabTimetable: string;
  tabRecordings: string;
  watchRecordedBtn: string;
  reminderRemovedToast: string;
  reminderSetPrefix: string;
  reminderOnBtn: string;
  remindMeBtn: string;
  joinLiveBtn: string;
  openStreamBtn: string;
  liveStreamBadge: string;
  closePlayerAria: string;
  connectedClassroomPrefix: string;
  connectedClassroomSuffix: string;
  channelPrefix: string;
  dataSaverStreamNote: string;
  askDoubtLiveBtn: string;
  leaveRoomBtn: string;
  emptySessionsTitle: string;
  emptySessionsHint: string;
  emptyRecordingsHint: string;
}

export const LIVE_SCHEDULE_COPY: LiveScheduleCopy = {
  timetablePageTitle: "Weekly Class Timetable",
  livePageTitle: "Live Classes & Recordings",
  liveNowBadge: "LIVE NOW",
  nextQaPrefix: "Next Q&A Segment in",
  watchingCount: "342 students watching",
  lowDataSupported: "Low-data mode supported",
  joinMockPlayerBtn: "Join Mock Live Player",
  zoomBtn: "Zoom",
  youtubeBtn: "YouTube Live",
  zoomToast: "Opening Zoom Classroom link (Demo preview)...",
  youtubeToast: "Opening YouTube Live unlisted stream (Demo)...",
  tabLive: "Live & Upcoming",
  tabTimetable: "Weekly Timetable (Mon–Sun)",
  tabRecordings: "Past Recordings",
  watchRecordedBtn: "Watch Recorded Lesson",
  reminderRemovedToast: "Reminder removed",
  reminderSetPrefix: "Reminder set for",
  reminderOnBtn: "Reminder On",
  remindMeBtn: "Remind Me",
  joinLiveBtn: "Join Live",
  openStreamBtn: "Open Stream",
  liveStreamBadge: "LIVE STREAM",
  closePlayerAria: "Close live player",
  connectedClassroomPrefix: "Connected to",
  connectedClassroomSuffix: "Classroom",
  channelPrefix: "Channel:",
  dataSaverStreamNote: "Data Saver: 480p Smooth Stream",
  askDoubtLiveBtn: "Ask a Doubt Live",
  leaveRoomBtn: "Leave Room",
  emptySessionsTitle: "No live classes scheduled yet",
  emptySessionsHint:
    "When your teacher schedules a live class, it will show up here.",
  emptyRecordingsHint: "Recorded lessons will appear here after live classes.",
};

export const DAY_LABELS: Record<TimetableSession["day"], string> = {
  Mon: "Mon",
  Tue: "Tue",
  Wed: "Wed",
  Thu: "Thu",
  Fri: "Fri",
  Sat: "Sat",
  Sun: "Sun",
};
