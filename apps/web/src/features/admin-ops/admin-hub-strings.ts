import { brand } from "@/lib/brand";

export const ADMIN_HUB_COPY = {
  pageTitle: "Admin Home",
  heroTitle: "Admin overview",
  heroSub: `Quick access to school operations for ${brand.name}. Platform tools live in the sidebar.`,
  teachersTitle: "Teacher registry",
  teachersDesc:
    "Register teacher accounts with their Google email address so they can access the course studio.",
  teachersCta: "Open Teachers",
  teacherCountLabel: "teachers",
  linksTitle: "Parent–child links",
  linksDesc:
    "Verify parent link requests, manage active guardian links, and resolve safety reports.",
  linksCta: "Manage parent links",
  usersTitle: "Users",
  usersDesc: "Search accounts, assign roles, and reset passwords.",
  usersCta: "Open Users",
  usersBadge: "Accounts",
  filesTitle: "Files",
  filesDesc: "Browse and remove uploaded files across accounts.",
  filesCta: "Open Files",
  filesBadge: "Storage",
  rolesTitle: "Roles",
  rolesDesc: "Review permissions and manage custom roles.",
  rolesCta: "Open Roles",
  rolesBadge: "Access",
  auditTitle: "Audit log",
  auditDesc: "Inspect recent admin actions across the platform.",
  auditCta: "Open Audit log",
  auditBadge: "History",
  noAccessTitle: "You do not have access to the admin dashboard.",
  noAccessDesc:
    "Ask an administrator to give your account a role with admin permissions.",
} as const;
