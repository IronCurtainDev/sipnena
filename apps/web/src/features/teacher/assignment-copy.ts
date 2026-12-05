export interface AssignCopy {
  title: string;
  subtitle: string;
  submissionsLabel: string;
  empty: string;
  emptyPublished: string;
  graded: string;
  needsReview: string;
  overdue: string;
  scoreLabel: string;
  feedbackLabel: string;
  feedbackPlaceholder: string;
  saveGradeBtn: string;
  savedToast: string;
  reviewBtn: string;
  hideReviewBtn: string;
  studentWorkLabel: string;
  promptLabel: string;
  tabMarking: string;
  tabPublished: string;
  allGrades: string;
  createBtn: string;
  publishedToast: string;
  submittedCount: string;
  pendingMarkCount: string;
  missingHeading: string;
  noMissing: string;
  viewSubmissions: string;
  dueLabel: string;
  marksLabel: string;
}

export const ASSIGN_COPY: AssignCopy = {
  title: "Assignments",
  subtitle:
    "Send homework by grade, see who still needs to submit, then mark and send feedback.",
  submissionsLabel: "submissions",
  empty: "No submissions match these filters.",
  emptyPublished: "No published assignments for this grade yet.",
  graded: "Graded",
  needsReview: "Needs review",
  overdue: "Overdue",
  scoreLabel: "Score",
  feedbackLabel: "Teacher feedback",
  feedbackPlaceholder: "Well labeled! Watch the focal arrow direction...",
  saveGradeBtn: "Save grade",
  savedToast: "Saved grade and feedback",
  reviewBtn: "Review work",
  hideReviewBtn: "Close review",
  studentWorkLabel: "Student submission",
  promptLabel: "Assignment instructions",
  tabMarking: "Marking",
  tabPublished: "Published",
  allGrades: "All grades",
  createBtn: "Create assignment",
  publishedToast: "Assignment published",
  submittedCount: "Submitted",
  pendingMarkCount: "To mark",
  missingHeading: "Still missing",
  noMissing: "Everyone enrolled has submitted.",
  viewSubmissions: "Open marking",
  dueLabel: "Due",
  marksLabel: "Marks",
};

export const CREATE_ASSIGNMENT_COPY: {
  heading: string;
  gradeLabel: string;
  courseLabel: string;
  unitLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  instructionsLabel: string;
  instructionsPlaceholder: string;
  maxScoreLabel: string;
  dueLabel: string;
  modeLabel: string;
  modeBoth: string;
  modeText: string;
  modeImage: string;
  submitBtn: string;
  cancelBtn: string;
  noCourses: string;
  pdfLabel: string;
  pdfHint: string;
  removePdf: string;
} = {
  heading: "Create new assignment",
  gradeLabel: "Grade",
  courseLabel: "Course",
  unitLabel: "Unit / section",
  titleLabel: "Assignment title",
  titlePlaceholder: "e.g. Ray diagram worksheet 1",
  instructionsLabel: "Question / instructions for students",
  instructionsPlaceholder:
    "Write the question or task. Students will submit a written answer and/or photo.",
  maxScoreLabel: "Max score",
  dueLabel: "Due date (optional)",
  modeLabel: "Student submission type",
  modeBoth: "Written answer + photo",
  modeText: "Typed answer only",
  modeImage: "Answer photo only",
  submitBtn: "Publish assignment",
  cancelBtn: "Cancel",
  noCourses:
    "Create a paid course with at least one unit for this grade first.",
  pdfLabel: "Attach PDF worksheet (optional)",
  pdfHint: "Choose PDF file",
  removePdf: "Remove",
};
