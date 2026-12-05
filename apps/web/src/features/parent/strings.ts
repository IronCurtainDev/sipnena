import type { GuardianRelationship } from "@/data/parent-guardian-links";

export interface ParentCopy {
  pageTitle: string;
  guardianGreeting: string;
  guardianSub: string;
  linkChildBtn: string;
  linkChildHint: string;
  emptyTitle: string;
  emptySub: string;
  coursesLabel: string;
  completedLabel: string;
  quizzesLabel: string;
  enrolledCourses: string;
  lessonsCompleted: string;
  quizAttempts: string;
  recentQuizScores: string;
  viewProgress: string;
  submittedLabel: string;
  noQuizzes: string;
  timetableHeading: string;
  fullTimetableLink: string;
  noUpcomingClasses: string;
  backToChildren: string;
  olBadge: string;
  alsoLinkedHeading: string;
  relationship: Record<GuardianRelationship, string>;
}

export const PARENT_COPY: ParentCopy = {
  pageTitle: "My children",
  guardianGreeting: "Your children",
  guardianSub:
    "Select a child to view learning progress and recent quiz scores.",
  linkChildBtn: "Ask school to link",
  linkChildHint: "School staff link children to your account after you ask.",
  emptyTitle: "No linked children yet",
  emptySub: "When a child is linked, their progress will show here.",
  coursesLabel: "Courses",
  completedLabel: "Completed",
  quizzesLabel: "Quizzes",
  enrolledCourses: "Enrolled Courses",
  lessonsCompleted: "Lessons Completed",
  quizAttempts: "Quiz Attempts",
  recentQuizScores: "Recent Quiz Scores",
  viewProgress: "View Progress →",
  submittedLabel: "Submitted",
  noQuizzes: "No quiz scores yet for this child.",
  timetableHeading: "Upcoming Classes",
  fullTimetableLink: "Full Schedule →",
  noUpcomingClasses: "No upcoming classes scheduled yet.",
  backToChildren: "Back to My children",
  olBadge: " (G.C.E. O/L)",
  alsoLinkedHeading: "Also linked",
  relationship: {
    mother: "Mother",
    father: "Father",
    guardian: "Guardian",
  },
};
