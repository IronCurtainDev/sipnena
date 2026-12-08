export type StudentTeachersCopy = {
  pageTitle: string;
  heading: string;
  sub: string;
  searchPlaceholder: string;
  emptyTitle: string;
  emptyBody: string;
  noResultsTitle: string;
  noResultsBody: string;
  profileHeading: string;
  profileFallback: string;
  subjectsLabel: string;
  coursesLabel: string;
  coursesSub: string;
  sessionsLabel: string;
  sessionsSub: string;
  noSubjects: string;
  noCourses: string;
  noSessions: string;
  allSubjects: string;
  courseFilterLabel: string;
  joinBtn: string;
  openCourseBtn: string;
  viewProfileBtn: string;
  backToTeachers: string;
  notFoundTitle: string;
  notFoundBody: string;
  courseCount: (n: number) => string;
  sessionCount: (n: number) => string;
  meetingMissing: string;
  meetingOpened: string;
};

export const STUDENT_TEACHERS_COPY: StudentTeachersCopy = {
  pageTitle: "Teachers",
  heading: "Teachers",
  sub: "Search by name or subject, then open a teacher profile.",
  searchPlaceholder: "Search by teacher name or subject…",
  emptyTitle: "No teachers yet",
  emptyBody: "Active teachers will show here once admin adds them.",
  noResultsTitle: "No matches",
  noResultsBody: "Try another name or subject.",
  profileHeading: "Teacher profile",
  profileFallback: "Browse this teacher's courses and upcoming sessions below.",
  subjectsLabel: "Subjects",
  coursesLabel: "Courses",
  coursesSub: "Open a course to start learning with this teacher.",
  sessionsLabel: "Upcoming sessions",
  sessionsSub: "Join live classes when the meeting link is ready.",
  noSubjects: "No subjects listed",
  noCourses: "No courses for this teacher yet",
  noSessions: "No upcoming online sessions",
  allSubjects: "All subjects",
  courseFilterLabel: "Filter courses",
  joinBtn: "Join",
  openCourseBtn: "Open",
  viewProfileBtn: "View profile",
  backToTeachers: "All teachers",
  notFoundTitle: "Teacher not found",
  notFoundBody: "This teacher is missing or no longer active.",
  courseCount: (n) => `${n} course${n === 1 ? "" : "s"}`,
  sessionCount: (n) => `${n} upcoming`,
  meetingMissing: "No meeting link yet for this session.",
  meetingOpened: "Opening meeting link…",
};
