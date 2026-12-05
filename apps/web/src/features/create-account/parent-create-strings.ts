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
  topBadge: "Parent account",
  footer: "School links your children",
  backBtn: "Back",
  title: "Create parent account",
  subtitle: "Follow learning progress after school links your children.",
  nameLabel: "Full name",
  emailLabel: "Email",
  passwordLabel: "Password (min 8)",
  schoolNote:
    "School staff will link your children. You cannot link them yourself.",
  submitBtn: "Create parent account",
  successMsg: "Parent account created.",
  genericErr: "Could not create account.",
  backToRoles: "Choose a different role",
  loginPrompt: "Already have a parent account?",
  loginLink: "Sign in",
};
