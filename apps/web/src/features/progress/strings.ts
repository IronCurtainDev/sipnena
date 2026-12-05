export interface ProgressCopy {
  pageTitle: string;
  tabOverview: string;
  tabHistory: string;
  tabMistakes: string;
  overviewHeading: string;
  unitsWord: string;
  historyHeading: string;
  mistakesHeading: string;
  mistakesSub: string;
  retryWrongBtn: string;
  previousAnswerPrefix: string;
  correctAnswerPrefix: string;
  retryScorePrefix: string;
  selectOptionHint: string;
  retryGradedToast: string;
  checkRetryBtn: string;
  emptyHistory: string;
  emptyMistakes: string;
  emptyOverview: string;
}

export const PROGRESS_COPY: ProgressCopy = {
  pageTitle: "Progress Analytics & Mistake Bank",
  tabOverview: "Syllabus Completion",
  tabHistory: "Quiz History",
  tabMistakes: "Mistake Bank (3)",
  overviewHeading: "Subject-by-Subject Syllabus Completion",
  unitsWord: "units",
  historyHeading: "Quiz History & Score Trends",
  mistakesHeading: "Mistake Bank — Review & Clear Wrong Questions",
  mistakesSub:
    "Questions you missed in previous quizzes are saved here until you master them.",
  retryWrongBtn: "Retry Wrong Questions",
  previousAnswerPrefix: "Previous answer:",
  correctAnswerPrefix: "Correct:",
  retryScorePrefix: "Retry Score:",
  selectOptionHint: "Select an option for each question above.",
  retryGradedToast: "Mistake Bank retry graded!",
  checkRetryBtn: "Check Retry Answers",
  emptyHistory: "No quiz attempts yet. Finish a lesson quiz to see history.",
  emptyMistakes: "No wrong answers saved yet. Keep practicing!",
  emptyOverview: "Enroll in a course to track syllabus progress here.",
};
