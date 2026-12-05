import { brand } from "@/lib/brand";
export interface ParentCreateStrings {
  langSwitcherAria: string;
  brandSubtitle: string;
  topBadge: string;
  footer: string;
  backBtn: string;
  title: string;
  subtitle: string;
  nameLabel: string;
  emailLabel: string;
  passwordLabel: string;
  schoolNote: string;
  submitBtn: string;
  successMsg: string;
  genericErr: string;
  backToRoles: string;
  loginPrompt: string;
  loginLink: string;
}

export const PARENT_CREATE_STRINGS: ParentCreateStrings = {
  langSwitcherAria: "Language",
  brandSubtitle: brand.name,
  topBadge: "Parent account • Google only",
  footer: "School links your children",
  backBtn: "Back",
  title: "Create parent account",
  subtitle:
    "Register with your Google account to follow learning progress once school links your children.",
  nameLabel: "Full name",
  emailLabel: "Google email",
  passwordLabel: "Password (min 8)",
  schoolNote:
    "Parent accounts use Google sign-in only. School staff will link your children after you register — you cannot link them yourself.",
  submitBtn: "Register with Google",
  successMsg: "Opening Google sign-in...",
  genericErr: "Could not start Google registration.",
  backToRoles: "Choose a different role",
  loginPrompt: "Already have a parent account?",
  loginLink: "Sign in with Google",
};
