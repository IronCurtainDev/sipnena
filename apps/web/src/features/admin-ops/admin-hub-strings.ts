import { brand } from "@/lib/brand";
export const ADMIN_HUB_COPY: {
  pageTitle: string;
  heroBadge: string;
  heroTitle: string;
  heroSub: string;
  teachersTitle: string;
  teachersDesc: string;
  teachersCta: string;
  teacherCountLabel: string;
  accountHeading: string;
  accountDesc: string;
  signInLink: string;
  noAccessTitle: string;
  noAccessDesc: string;
} = {
  pageTitle: "Admin Home",
  heroBadge: `${brand.name} Operations`,
  heroTitle: "Admin & Operations Desk",
  heroSub:
    "Manage teacher accounts, monitor students, and verify parent–child link requests.",
  teachersTitle: "Teacher registry",
  teachersDesc:
    "Create teacher accounts for the course studio. Teachers sign in with their email and password.",
  teachersCta: "Open Teachers",
  teacherCountLabel: "teachers",
  accountHeading: "Admin dashboard",
  accountDesc:
    "Sign in with an administrator account to manage users, files, and roles.",
  signInLink: "Sign in to admin account",
  noAccessTitle: "You do not have access to the admin dashboard.",
  noAccessDesc:
    "Ask an administrator to give your account a role with admin permissions.",
};
