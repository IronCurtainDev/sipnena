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
  createAccountBtn: string;
  signInBtn: string;
}

export const ROLE_CHOOSE_STRINGS: RoleChooseStrings = {
  langSwitcherAria: "Language",
  brandSubtitle: "SipNena",
  topBadge: "Create account",
  loginTopBadge: "Sign in",
  footer: "Grades 6–11 · Sri Lanka",
  backBtn: "Back",
  title: "Who is joining SipNena?",
  loginTitle: "Who is signing in?",
  subtitle: "Choose student or parent. You can create an account or sign in.",
  loginSubtitle: "Choose student or parent to continue.",
  studentTitle: "Student",
  studentSub: "Learn lessons, quizzes, and courses.",
  parentTitle: "Parent / Guardian",
  parentSub: "Follow your child's progress. School links children for you.",
  createAccountBtn: "Create account",
  signInBtn: "Sign in",
};
