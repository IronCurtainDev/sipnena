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
  hint: string;
}

export const PARENT_LOGIN_STRINGS: ParentLoginStrings = {
  langSwitcherAria: "Language",
  brandSubtitle: brand.name,
  topBadge: "Parent sign in • Google only",
  footer: "Registered in Admin • Same Google email",
  backBtn: "Back",
  title: "Parent / Guardian sign in",
  subtitle: "Sign in with the Google email registered by your school admin.",
  emailLabel: "Google email",
  passwordLabel: "Password",
  submitBtn: "Continue with Google",
  successMsg: "Opening Google sign-in...",
  genericErr: "Could not start Google sign-in.",
  hint: "Parents are registered in Admin and sign in with the same Google email. School staff link your children after verification.",
};
