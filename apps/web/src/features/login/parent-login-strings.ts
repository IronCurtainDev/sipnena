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
  topBadge: "Parent sign in • Google only",
  footer: "School links your children",
  backBtn: "Back",
  title: "Parent / Guardian sign in",
  subtitle: "Sign in with your Google account to open your family overview.",
  emailLabel: "Google email",
  passwordLabel: "Password",
  submitBtn: "Continue with Google",
  successMsg: "Opening Google sign-in...",
  genericErr: "Could not start Google sign-in.",
  createPrompt: "Need a parent account?",
  createLink: "Register with Google",
  hint: "Parent accounts use Google sign-in only. School staff link your children after verification.",
};
