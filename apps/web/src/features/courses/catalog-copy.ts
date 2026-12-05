export interface CatalogExtraCopy {
  allGrades: string;
  fromTeacher: string;
  unitsWord: string;
  completedWord: string;
  accessAll: string;
  accessUnlocked: string;
  accessPending: string;
  accessLocked: string;
  unlockedBadge: string;
  pendingBadge: string;
  rejectedBadge: string;
  lockedBadge: string;
  freeTuitionLabel: string;
  permissionStatusLabel: string;
  approvedSummary: string;
  pendingSummary: string;
  rejectedSummary: string;
  lockedSummary: string;
  publicSummary: string;
  publicStartBtn: string;
  publicBadge: string;
  openCourseBtn: string;
  askAccessBtn: string;
  signInToAskBtn: string;
  viewCourseBtn: string;
  requestSentToast: string;
  heroSummarySignedIn: (unlocked: number, pending: number) => string;
  heroSummarySignedOut: string;
  emptyNoPublishedTitle: string;
  emptyNoPublishedDesc: string;
  mediumNames: Record<"si" | "ta" | "en", string>;
  mediumShort: Record<"si" | "ta" | "en", string>;
  termWord: (term: number) => string;
}

export const CATALOG_EXTRA_COPY: CatalogExtraCopy = {
  allGrades: "All Grades",
  fromTeacher: "Unlocked",
  unitsWord: "units",
  completedWord: "done",
  accessAll: "All Courses",
  accessUnlocked: "My Unlocked",
  accessPending: "Pending Approval",
  accessLocked: "Needs Permission",
  unlockedBadge: "Access Granted",
  pendingBadge: "Pending Approval",
  rejectedBadge: "Not Approved",
  lockedBadge: "Teacher Permission",
  freeTuitionLabel: "Free Tuition",
  permissionStatusLabel: "Enrollment Status",
  approvedSummary: "Free · Approved by teacher",
  pendingSummary: "Waiting for teacher approval",
  rejectedSummary: "Request declined by teacher",
  lockedSummary: "Free · Ask teacher for access",
  publicSummary: "Free · Open to everyone",
  publicStartBtn: "Create Account to Start",
  publicBadge: "Open to All",
  openCourseBtn: "Open Course",
  askAccessBtn: "Ask Access",
  signInToAskBtn: "Sign In to Ask",
  viewCourseBtn: "View Course",
  requestSentToast: "Access request sent to teacher.",
  heroSummarySignedIn: (unlocked, pending) =>
    `${unlocked} unlocked · ${pending} pending · Ask a teacher to unlock any tuition course.`,
  heroSummarySignedOut:
    "Browse published tuition courses and sign in as a student to request access from your teacher.",
  emptyNoPublishedTitle: "No published courses yet",
  emptyNoPublishedDesc:
    "Once a teacher publishes a course from the Teacher Studio, students will see it here and can request access.",
  mediumNames: {
    si: "Sinhala Medium",
    ta: "Tamil Medium",
    en: "English Medium",
  },
  mediumShort: { si: "Sinhala", ta: "Tamil", en: "English" },
  termWord: (term) => `Term ${term}`,
};
