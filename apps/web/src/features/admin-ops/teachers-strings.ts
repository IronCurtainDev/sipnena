export interface AdminTeachersCopy {
  pageTitle: string;
  heading: string;
  sub: string;
  createBtn: string;
  emptyTitle: string;
  emptyDesc: string;
  noMatchesTitle: string;
  noMatchesDesc: string;
  clearFiltersBtn: string;
  clearSearch: string;
  searchPlaceholder: string;
  allBtn: string;
  statTotal: string;
  statActive: string;
  statDisabled: string;
  statSubjects: string;
  colName: string;
  colEmail: string;
  colSubjects: string;
  colStatus: string;
  colCourses: string;
  colActions: string;
  statusActive: string;
  statusDisabled: string;
  editBtn: string;
  disableBtn: string;
  enableBtn: string;
  dialogCreateTitle: string;
  dialogEditTitle: string;
  backToTeachers: string;
  notFoundTitle: string;
  notFoundDesc: string;
  photoLabel: string;
  photoHint: string;
  photoChangeBtn: string;
  photoRemoveBtn: string;
  photoError: string;
  nameLabel: string;
  emailLabel: string;
  emailHint: string;
  subjectsLabel: string;
  subjectsHint: string;
  subjectsCustomPlaceholder: string;
  subjectsAddBtn: string;
  bioLabel: string;
  phoneLabel: string;
  initialsLabel: string;
  saveBtn: string;
  cancelBtn: string;
  createdToast: string;
  updatedToast: string;
  disabledToast: string;
  enabledToast: string;
  errorGeneric: string;
  hubTitle: string;
  hubDesc: string;
  hubCta: string;
  teacherCountLabel: string;
}

export const ADMIN_TEACHERS_COPY: AdminTeachersCopy = {
  pageTitle: "Teachers",
  heading: "Teacher registry",
  sub: "Register teacher accounts with their Google email address. Teachers sign in with Google using the exact same email.",
  createBtn: "Add teacher",
  emptyTitle: "No teachers yet",
  emptyDesc: "Add a teacher so they can create courses for students.",
  noMatchesTitle: "No teachers match your filters",
  noMatchesDesc: "Try another name, subject, or status.",
  clearFiltersBtn: "Clear filters",
  clearSearch: "Clear search",
  searchPlaceholder: "Search by name, email, or subject…",
  allBtn: "All",
  statTotal: "Total teachers",
  statActive: "Active",
  statDisabled: "Disabled",
  statSubjects: "Subjects covered",
  colName: "Name",
  colEmail: "Email",
  colSubjects: "Subjects",
  colStatus: "Status",
  colCourses: "Courses",
  colActions: "Actions",
  statusActive: "Active",
  statusDisabled: "Disabled",
  editBtn: "Edit",
  disableBtn: "Disable",
  enableBtn: "Enable",
  dialogCreateTitle: "Add teacher",
  dialogEditTitle: "Edit teacher",
  backToTeachers: "Back to teachers",
  notFoundTitle: "Teacher not found",
  notFoundDesc: "This teacher account may have been removed.",
  photoLabel: "Profile photo",
  photoHint: "Upload a JPG or PNG photo (optional)",
  photoChangeBtn: "Change photo",
  photoRemoveBtn: "Remove photo",
  photoError: "Please choose a valid image file.",
  nameLabel: "Full name",
  emailLabel: "Google email",
  emailHint:
    "Teacher signs in at /login/teacher with Google using this exact email.",
  subjectsLabel: "Subjects",
  subjectsHint: "Select all subjects this teacher teaches.",
  subjectsCustomPlaceholder: "Other subject (e.g. Accounting)",
  subjectsAddBtn: "Add",
  bioLabel: "Bio",
  phoneLabel: "Phone",
  initialsLabel: "Initials",
  saveBtn: "Save",
  cancelBtn: "Cancel",
  createdToast: "Teacher created",
  updatedToast: "Teacher updated",
  disabledToast: "Teacher disabled",
  enabledToast: "Teacher enabled",
  errorGeneric: "Could not save teacher",
  hubTitle: "Teacher registry",
  hubDesc: "Create and manage teacher accounts for the course studio.",
  hubCta: "Open Teachers",
  teacherCountLabel: "teachers",
};
