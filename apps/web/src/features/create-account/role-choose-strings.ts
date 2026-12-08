import { brand } from "@/lib/brand";
export type RoleChooseMode = "register" | "login";

export interface RoleChooseStrings {
  langSwitcherAria: string;
  brandSubtitle: string;
  topBadge: string;
  loginTopBadge: string;
  footer: string;
  backBtn: string;
  title: string;
  loginTitle: string;
  subtitle: string;
  loginSubtitle: string;
  studentTitle: string;
  studentSub: string;
  parentTitle: string;
  parentSub: string;
  teacherTitle: string;
  teacherSub: string;
  teacherLoginOnlyNote: string;
  parentLoginOnlyNote: string;
  createAccountBtn: string;
  signInBtn: string;
  noAccountPrompt: string;
  createStudentOrParentLink: string;
  teacherRegisterPrompt: string;
  teacherSignInLink: string;
  teacherRegisterNote: string;
  adminSignInPrompt: string;
  adminSignInLink: string;
}

export const ROLE_CHOOSE_STRINGS: RoleChooseStrings = {
  langSwitcherAria: "Language",
  brandSubtitle: brand.name,
  topBadge: "Create account • Google only",
  loginTopBadge: "Sign in • Google only",
  footer: "Grades 6–11 & Beyond · Sri Lanka",
  backBtn: "Back",
  title: `Who is joining ${brand.name}?`,
  loginTitle: "Who is signing in?",
  subtitle: "Students and parents register and sign in with Google only.",
  loginSubtitle:
    "Choose Student, Parent, or Teacher to continue with Google sign-in.",
  studentTitle: "Student",
  studentSub: "Learn lessons, quizzes, and courses with your Google account.",
  parentTitle: "Parent / Guardian",
  parentSub:
    "Sign in with the Google email registered by your school admin.",
  teacherTitle: "Teacher",
  teacherSub: "Manage courses, lessons, assignments, and live quizzes.",
  teacherLoginOnlyNote: "Registered in Admin • Same Google email",
  parentLoginOnlyNote: "Registered in Admin • Same Google email",
  createAccountBtn: "Register with Google",
  signInBtn: "Sign in with Google",
  noAccountPrompt: "Don't have an account?",
  createStudentOrParentLink: "Register as a Student or Parent",
  teacherRegisterPrompt: "Are you a teacher?",
  teacherSignInLink: "Sign in with Google as a Teacher",
  teacherRegisterNote:
    "Teachers are registered in Admin and sign in with the same Google email.",
  adminSignInPrompt: "School administrator?",
  adminSignInLink: "Admin sign in",
};
