import { brand } from "@/lib/brand";
export interface ParentLoginStrings {
  langSwitcherAria: string;
  brandSubtitle: string;
  topBadge: string;
  footer: string;
  backBtn: string;
  title: string;
  subtitle: string;
  emailLabel: string;
  passwordLabel: string;
  submitBtn: string;
  successMsg: string;
  genericErr: string;
  createPrompt: string;
  createLink: string;
  hint: string;
}

export const PARENT_LOGIN_STRINGS: ParentLoginStrings = {
  langSwitcherAria: "Language",
  brandSubtitle: brand.name,
  topBadge: "Parent sign in",
  footer: "School links your children",
  backBtn: "Back",
  title: "Parent / guardian sign in",
  subtitle: "Open your family overview with your email and password.",
  emailLabel: "Email",
  passwordLabel: "Password",
  submitBtn: "Sign in",
  successMsg: "Welcome back. Opening parent home...",
  genericErr: "Could not sign in.",
  createPrompt: "Need an account?",
  createLink: "Create parent account",
  hint: "Demo: priyani@sipnena.test / password123",
};
