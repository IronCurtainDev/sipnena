export interface AdminStudentsCopy {
  pageTitle: string;
  heading: string;
  sub: string;
  statTotal: string;
  statOnTrack: string;
  statAtRisk: string;
  statActive: string;
  searchPlaceholder: string;
  allGrades: string;
  allMediums: string;
  allBtn: string;
  onTrackBtn: string;
  atRiskBtn: string;
  emptyTitle: string;
  emptyDesc: string;
  noMatchesTitle: string;
  noMatchesDesc: string;
  clearFiltersBtn: string;
  clearSearch: string;
  colStudent: string;
  colGradeMedium: string;
  colClasses: string;
  colProgress: string;
  colLastActive: string;
  colStatus: string;
  statusOnTrack: string;
  statusAtRisk: string;
  neverActive: string;
  viewBtn: string;
  riskHint: string;
  onTrackHint: string;
  classesSuffix: string;
  hubTitle: string;
  hubDesc: string;
  hubCta: string;
  studentCountLabel: string;
}

export const ADMIN_STUDENTS_COPY: AdminStudentsCopy = {
  pageTitle: "Students",
  heading: "Student roster",
  sub: "See every student, their class, learning progress, and who needs help.",
  statTotal: "Total students",
  statOnTrack: "On track",
  statAtRisk: "Need help",
  statActive: "Active this week",
  searchPlaceholder: "Search by student name or email…",
  allGrades: "All grades",
  allMediums: "All mediums",
  allBtn: "All",
  onTrackBtn: "On track",
  atRiskBtn: "Need help",
  emptyTitle: "No students yet",
  emptyDesc:
    "Students appear here after they create an account or are added to a class.",
  noMatchesTitle: "No students match your filters",
  noMatchesDesc: "Try another name, grade, medium, or status.",
  clearFiltersBtn: "Clear filters",
  clearSearch: "Clear search",
  colStudent: "Student",
  colGradeMedium: "Grade / Medium",
  colClasses: "Classes",
  colProgress: "Progress",
  colLastActive: "Last active",
  colStatus: "Status",
  statusOnTrack: "On track",
  statusAtRisk: "Needs help",
  neverActive: "No activity",
  viewBtn: "View",
  riskHint: "Inactive for 7+ days or average quiz score below 50%.",
  onTrackHint: "Recently active with a healthy quiz average.",
  classesSuffix: "classes",
  hubTitle: "Student roster",
  hubDesc: "Review students, their classes, progress, and who needs help.",
  hubCta: "Open Students",
  studentCountLabel: "students",
};
