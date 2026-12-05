export interface TeacherScheduleCopy {
  tutorBannerBadge: string;
  tutorTitleLine: string;
  tutorSubLine: string;
  quickUploadBtn: string;
  quickQuizBtn: string;
  schedulePageTitle: string;
  scheduleHeading: string;
  scheduleSub: string;
  newSessionBtn: string;
  emptyHeading: string;
  emptyBody: string;
  editSessionBtn: string;
  deleteSessionBtn: string;
  deleteConfirm: string;
  materialsReady: string;
  markReady: string;
  copyKeyBtn: string;
  keyCopiedToast: string;
  startBroadcastBtn: string;
  hostLaunchToast: string;
  sessionSavedToast: string;
  sessionDeletedToast: string;
  formCreateHeading: string;
  formEditHeading: string;
  topicField: string;
  topicPlaceholder: string;
  dayField: string;
  timeField: string;
  timePlaceholder: string;
  subjectField: string;
  gradeField: string;
  mediumField: string;
  mediumPlaceholder: string;
  channelField: string;
  meetingUrlField: string;
  meetingUrlPlaceholderTeams: string;
  meetingUrlPlaceholderZoom: string;
  meetingUrlPlaceholderYoutube: string;
  meetingUrlMissing: string;
  openMeetingBtn: string;
  meetingOpenedToast: string;
  saveSessionBtn: string;
  cancelBtn: string;
  upcomingClassesTitle: string;
  manageScheduleLink: string;
  pendingInboxTitle: string;
  viewAllDoubtsLink: string;
  answerNowBtn: string;
  noPendingDoubts: string;
}

export const TEACHER_EXTRA_COPY: TeacherScheduleCopy = {
  tutorBannerBadge: "Registered Educator Workspace",
  tutorTitleLine: "Welcome to your teacher studio",
  tutorSubLine: "Create courses, live sessions, and quizzes for your students",
  quickUploadBtn: "+ New Course",
  quickQuizBtn: "+ Build MCQ Quiz",
  schedulePageTitle: "Live sessions",
  scheduleHeading: "Live sessions",
  scheduleSub:
    "Schedule, edit, and host your online Teams, Zoom, or YouTube classes.",
  newSessionBtn: "New session",
  emptyHeading: "Schedule your first live session",
  emptyBody: "Add a day, time, and topic so students can join on time.",
  editSessionBtn: "Edit",
  deleteSessionBtn: "Delete session",
  deleteConfirm: "Delete this live session?",
  materialsReady: "Tutes ready",
  markReady: "Mark tutes ready",
  copyKeyBtn: "Copy stream key",
  keyCopiedToast: "Stream key copied.",
  startBroadcastBtn: "Start live",
  hostLaunchToast: "Opening host room (demo)…",
  sessionSavedToast: "Live session saved.",
  sessionDeletedToast: "Live session deleted.",
  formCreateHeading: "New live session",
  formEditHeading: "Edit live session",
  topicField: "Topic",
  topicPlaceholder: "What will you teach?",
  dayField: "Day",
  timeField: "Time",
  timePlaceholder: "04:30 PM",
  subjectField: "Subject",
  gradeField: "Grade",
  mediumField: "Medium",
  mediumPlaceholder: "Sinhala & English",
  channelField: "Channel",
  meetingUrlField: "Meeting / live link",
  meetingUrlPlaceholderTeams: "https://teams.microsoft.com/l/meetup-join/…",
  meetingUrlPlaceholderZoom: "https://zoom.us/j/…",
  meetingUrlPlaceholderYoutube: "https://youtube.com/live/…",
  meetingUrlMissing: "Add a Teams, Zoom, or YouTube link in Edit.",
  openMeetingBtn: "Open link",
  meetingOpenedToast: "Opening meeting link…",
  saveSessionBtn: "Save session",
  cancelBtn: "Cancel",
  upcomingClassesTitle: "My Upcoming Live Sessions",
  manageScheduleLink: "Manage sessions →",
  pendingInboxTitle: "Students Waiting for Your Reply",
  viewAllDoubtsLink: "Open Full Queue →",
  answerNowBtn: "Reply Now",
  noPendingDoubts: "All student questions have been answered!",
};
