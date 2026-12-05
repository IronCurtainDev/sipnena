export interface AdminStudentsCopy {
  pageTitle: string;
  heading: string;
  sub: string;
  createBtn: string;
  statTotal: string;
  statActive: string;
  statDisabled: string;
  statLinked: string;
  searchPlaceholder: string;
  allGrades: string;
  allMediums: string;
  allBtn: string;
  activeBtn: string;
  disabledBtn: string;
  emptyTitle: string;
  emptyDesc: string;
  noMatchesTitle: string;
  noMatchesDesc: string;
  clearFiltersBtn: string;
  clearSearch: string;
  colStudent: string;
  colGradeMedium: string;
  colParents: string;
  colJoined: string;
  colStatus: string;
  statusActive: string;
  statusDisabled: string;
  viewBtn: string;
  editBtn: string;
  disableBtn: string;
  enableBtn: string;
  createdToast: string;
  updatedToast: string;
  disabledToast: string;
  enabledToast: string;
  dialogCreateTitle: string;
  dialogEditTitle: string;
  backToStudents: string;
  notFoundTitle: string;
  notFoundDesc: string;
  formHint: string;
  saveBtn: string;
  cancelBtn: string;
  hubTitle: string;
  hubDesc: string;
  hubCta: string;
  studentCountLabel: string;
}

export const ADMIN_STUDENTS_COPY: AdminStudentsCopy = {
  pageTitle: "Students",
  heading: "Student roster",
  sub: "Manage registered student accounts, grade and medium placement, linked parents, and account status.",
  createBtn: "Add student",
  statTotal: "Total students",
  statActive: "Active",
  statDisabled: "Disabled",
  statLinked: "Linked to parent",
  searchPlaceholder: "Search by student name or email…",
  allGrades: "All grades",
  allMediums: "All mediums",
  allBtn: "All",
  activeBtn: "Active",
  disabledBtn: "Disabled",
  emptyTitle: "No students yet",
  emptyDesc: "Add a student account to populate the roster.",
  noMatchesTitle: "No students match your filters",
  noMatchesDesc: "Try another name, grade, medium, or status.",
  clearFiltersBtn: "Clear filters",
  clearSearch: "Clear search",
  colStudent: "Student",
  colGradeMedium: "Grade / Medium",
  colParents: "Parents",
  colJoined: "Joined",
  colStatus: "Status",
  statusActive: "Active",
  statusDisabled: "Disabled",
  viewBtn: "View",
  editBtn: "Edit",
  disableBtn: "Disable",
  enableBtn: "Enable",
  createdToast: "Student created",
  updatedToast: "Student updated",
  disabledToast: "Student disabled",
  enabledToast: "Student enabled",
  dialogCreateTitle: "Add student",
  dialogEditTitle: "Edit student",
  backToStudents: "Back to students",
  notFoundTitle: "Student not found",
  notFoundDesc: "This student may have been removed or the link is outdated.",
  formHint: "Students sign in with Google using their registered email.",
  saveBtn: "Save",
  cancelBtn: "Cancel",
  hubTitle: "Student roster",
  hubDesc:
    "Review and manage student accounts, grade placement, and linked guardians.",
  hubCta: "Open Students",
  studentCountLabel: "students",
};
