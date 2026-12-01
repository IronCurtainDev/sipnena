import type { AppLanguage } from "@/lib/language";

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
  subjectsLabel: string;
  coursesLabel: string;
  sessionsLabel: string;
  noSubjects: string;
  noCourses: string;
  noSessions: string;
  allSubjects: string;
  courseFilterLabel: string;
  joinBtn: string;
  openCourseBtn: string;
  backToTeachers: string;
  notFoundTitle: string;
  notFoundBody: string;
  courseCount: (n: number) => string;
  sessionCount: (n: number) => string;
  meetingMissing: string;
  meetingOpened: string;
};

export const STUDENT_TEACHERS_COPY: Record<AppLanguage, StudentTeachersCopy> = {
  en: {
    pageTitle: "Teachers",
    heading: "Teachers",
    sub: "Search by name or subject, then open a teacher profile.",
    searchPlaceholder: "Search by teacher name or subject…",
    emptyTitle: "No teachers yet",
    emptyBody: "Active teachers will show here once admin adds them.",
    noResultsTitle: "No matches",
    noResultsBody: "Try another name or subject.",
    profileHeading: "Teacher profile",
    subjectsLabel: "Subjects",
    coursesLabel: "Courses",
    sessionsLabel: "Upcoming sessions",
    noSubjects: "No subjects listed",
    noCourses: "No courses for this teacher yet",
    noSessions: "No upcoming online sessions",
    allSubjects: "All subjects",
    courseFilterLabel: "Filter courses",
    joinBtn: "Join",
    openCourseBtn: "Open",
    backToTeachers: "All teachers",
    notFoundTitle: "Teacher not found",
    notFoundBody: "This teacher is missing or no longer active.",
    courseCount: (n) => `${n} course${n === 1 ? "" : "s"}`,
    sessionCount: (n) => `${n} upcoming`,
    meetingMissing: "No meeting link yet for this session.",
    meetingOpened: "Opening meeting link…",
  },
  si: {
    pageTitle: "ගුරුවරු",
    heading: "ගුරුවරු",
    sub: "නම හෝ විෂයෙන් සොයා ගුරු පැතිකඩ විවෘත කරන්න.",
    searchPlaceholder: "ගුරු නම හෝ විෂයෙන් සොයන්න…",
    emptyTitle: "ගුරුවරු නැත",
    emptyBody: "පරිපාලක ගුරුවරු එකතු කළ පසු මෙහි පෙනේ.",
    noResultsTitle: "ගැලපීම් නැත",
    noResultsBody: "වෙනත් නමක් හෝ විෂයක් උත්සාහ කරන්න.",
    profileHeading: "ගුරු පැතිකඩ",
    subjectsLabel: "විෂයන්",
    coursesLabel: "පාඨමාලා",
    sessionsLabel: "ඉදිරි සැසි",
    noSubjects: "විෂයන් නැත",
    noCourses: "මෙම ගුරුවරයාට පාඨමාලා නැත",
    noSessions: "ඉදිරි සජීවී සැසි නැත",
    allSubjects: "සියලු විෂයන්",
    courseFilterLabel: "පාඨමාලා පෙරහන",
    joinBtn: "සම්බන්ධ වන්න",
    openCourseBtn: "විවෘත කරන්න",
    backToTeachers: "සියලු ගුරුවරු",
    notFoundTitle: "ගුරුවරයා හමු නොවීය",
    notFoundBody: "මෙම ගුරුවරයා නැත හෝ අක්‍රියයි.",
    courseCount: (n) => `පාඨමාලා ${n}`,
    sessionCount: (n) => `ඉදිරි ${n}`,
    meetingMissing: "මෙම සැසියට සබැඳියක් නැත.",
    meetingOpened: "රැස්වීම් සබැඳිය විවෘත වෙමින්…",
  },
  ta: {
    pageTitle: "ஆசிரியர்கள்",
    heading: "ஆசிரியர்கள்",
    sub: "பெயர் அல்லது பாடத்தால் தேடி ஆசிரியர் சுயவிவரத்தைத் திறக்கவும்.",
    searchPlaceholder: "ஆசிரியர் பெயர் அல்லது பாடம்…",
    emptyTitle: "ஆசிரியர்கள் இல்லை",
    emptyBody: "நிர்வாகி ஆசிரியர்களைச் சேர்த்தபின் இங்கே தோன்றும்.",
    noResultsTitle: "பொருத்தங்கள் இல்லை",
    noResultsBody: "வேறு பெயர் அல்லது பாடத்தை முயற்சிக்கவும்.",
    profileHeading: "ஆசிரியர் சுயவிவரம்",
    subjectsLabel: "பாடங்கள்",
    coursesLabel: "பாடநெறிகள்",
    sessionsLabel: "வரவிருக்கும் அமர்வுகள்",
    noSubjects: "பாடங்கள் இல்லை",
    noCourses: "இந்த ஆசிரியருக்கு பாடநெறிகள் இல்லை",
    noSessions: "வரவிருக்கும் நேரலை அமர்வுகள் இல்லை",
    allSubjects: "அனைத்து பாடங்கள்",
    courseFilterLabel: "பாடநெறி வடிகட்டி",
    joinBtn: "சேர",
    openCourseBtn: "திற",
    backToTeachers: "அனைத்து ஆசிரியர்கள்",
    notFoundTitle: "ஆசிரியர் இல்லை",
    notFoundBody: "இந்த ஆசிரியர் இல்லை அல்லது செயலற்றவர்.",
    courseCount: (n) => `${n} பாடநெறி`,
    sessionCount: (n) => `வரவிருக்கும் ${n}`,
    meetingMissing: "இந்த அமர்வுக்கு இணைப்பு இல்லை.",
    meetingOpened: "சந்திப்பு இணைப்பு திறக்கிறது…",
  },
};
