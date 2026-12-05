export interface TeacherProfileCopy {
  pageTitle: string;
  heading: string;
  sub: string;
  noTeacherTitle: string;
  noTeacherDesc: string;
  disabledTitle: string;
  disabledDesc: string;
  detailsHeading: string;
  readOnlyNote: string;
  nameLabel: string;
  emailLabel: string;
  subjectsLabel: string;
  noSubjects: string;
  bioLabel: string;
  phoneLabel: string;
  initialsLabel: string;
  passwordHeading: string;
  passwordSub: string;
  currentPasswordLabel: string;
  newPasswordLabel: string;
  confirmPasswordLabel: string;
  updatePasswordBtn: string;
  passwordUpdatedToast: string;
  currentPasswordWrong: string;
  passwordMismatch: string;
  passwordTooShort: string;
  passwordSame: string;
  errorGeneric: string;
  logoutBtn: string;
  savedToast: string;
}

export const TEACHER_PROFILE_COPY: TeacherProfileCopy = {
  pageTitle: "My profile",
  heading: "Teacher profile",
  sub: "Update your teaching profile. Email stays on your sign-in account.",
  noTeacherTitle: "No teacher account selected",
  noTeacherDesc:
    "Ask an admin to create your teacher account, then sign in with Google on /login/teacher.",
  disabledTitle: "This teacher is disabled",
  disabledDesc: "Ask an admin to re-enable your account before signing in.",
  detailsHeading: "Account details",
  readOnlyNote:
    "Email is managed by your sign-in account. Name, subjects, phone, and bio can be updated here.",
  savedToast: "Profile saved.",
  nameLabel: "Display name",
  emailLabel: "Email",
  subjectsLabel: "Subjects",
  noSubjects: "No subjects assigned yet",
  bioLabel: "Bio",
  phoneLabel: "Phone",
  initialsLabel: "Initials",
  passwordHeading: "Change password",
  passwordSub: "Use at least 8 characters.",
  currentPasswordLabel: "Current password",
  newPasswordLabel: "New password",
  confirmPasswordLabel: "Confirm new password",
  updatePasswordBtn: "Update password",
  passwordUpdatedToast: "Password updated",
  currentPasswordWrong: "Current password is incorrect.",
  passwordMismatch: "New passwords do not match.",
  passwordTooShort: "New password must be at least 8 characters.",
  passwordSame: "New password must be different from the current password.",
  errorGeneric: "Could not update password",
  logoutBtn: "Sign out",
};
