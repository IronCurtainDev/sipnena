import { brand } from "@/lib/brand";

export const ADMIN_HUB_COPY = {
  pageTitle: "Admin Home",
  heroBadge: `${brand.name} Operations`,
  heroTitle: "Admin & Operations Desk",
  heroSub:
    "Manage teacher accounts, student roster, parent–child verification links, users, files, roles, and audit activity.",
  teachersTitle: "Teacher registry",
  teachersDesc:
    "Register teacher accounts with their Google email address so they can access the course studio.",
  teachersCta: "Open Teachers",
  teacherCountLabel: "teachers",
  noAccessTitle: "You do not have access to the admin dashboard.",
  noAccessDesc:
    "Ask an administrator to give your account a role with admin permissions.",
} as const;
