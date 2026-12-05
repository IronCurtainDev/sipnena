// Permissions are checked in code, so they are defined here; which role has
// which permission is stored in the database. Append new entries freely, but
// never rename one that has shipped: roles in deployed databases refer to it.
//
// SINGLE RESPONSIBILITY RULE FOR PERMISSIONS:
// Each permission assigned to a role must do only one discrete, atomic action
// (`resource:action`, e.g. `user:create`, `file:delete-any`). Never bundle multiple
// actions into compound permissions (avoid `manage` or `crud`). Keep reads,
// mutations, and sensitive state changes strictly isolated.
//
// `user:*` and `session:*` match Better Auth's admin plugin statements.
export const PERMISSIONS = {
  "user:list": { group: "Users", label: "View the user list" },
  "user:get": { group: "Users", label: "View user details" },
  "user:create": { group: "Users", label: "Create users" },
  "user:update": { group: "Users", label: "Edit user profiles" },
  "user:set-email": { group: "Users", label: "Change user emails" },
  "user:set-password": { group: "Users", label: "Set user passwords" },
  "user:set-role": { group: "Users", label: "Assign roles to users" },
  "user:ban": { group: "Users", label: "Ban users" },
  "user:unban": { group: "Users", label: "Unban users" },
  "user:impersonate": { group: "Users", label: "Sign in as another user" },
  "user:delete": { group: "Users", label: "Delete users" },
  "session:list": { group: "Sessions", label: "View user sessions" },
  "session:revoke": { group: "Sessions", label: "Sign users out" },
  "session:delete": { group: "Sessions", label: "Delete user sessions" },
  "file:list-any": { group: "Files", label: "View every user's files" },
  "file:download-any": { group: "Files", label: "Download any file" },
  "file:delete-any": { group: "Files", label: "Delete any file" },
  "role:list": { group: "Roles", label: "View roles and permissions" },
  "role:create": { group: "Roles", label: "Create roles" },
  "role:update": { group: "Roles", label: "Edit roles" },
  "role:delete": { group: "Roles", label: "Delete roles" },
  "api-docs:view": {
    group: "Developer",
    label: "Open API docs and developer tools",
  },
  "aiyoquiz:create": { group: "AiyoQuiz", label: "Create AiyoQuiz quizzes" },
  "aiyoquiz:update-own": {
    group: "AiyoQuiz",
    label: "Edit own AiyoQuiz quizzes",
  },
  "aiyoquiz:list-own": {
    group: "AiyoQuiz",
    label: "List own AiyoQuiz quizzes",
  },
  "aiyoquiz:delete-own": {
    group: "AiyoQuiz",
    label: "Delete own AiyoQuiz quizzes",
  },
  "aiyoquiz:host": { group: "AiyoQuiz", label: "Host a live AiyoQuiz session" },
  "aiyoquiz:join": { group: "AiyoQuiz", label: "Join a live AiyoQuiz session" },
  "aiyoquiz:view-results-own": {
    group: "AiyoQuiz",
    label: "View own AiyoQuiz session results",
  },
  "teacher:list": { group: "Teachers", label: "View the teacher registry" },
  "teacher:get": { group: "Teachers", label: "View teacher profile details" },
  "teacher:create": {
    group: "Teachers",
    label: "Register new teacher accounts",
  },
  "teacher:update": { group: "Teachers", label: "Edit teacher profiles" },
  "teacher:disable": { group: "Teachers", label: "Disable teacher accounts" },
  "teacher:enable": { group: "Teachers", label: "Enable teacher accounts" },
  "student:list": { group: "Students", label: "View the student roster" },
  "student:get": { group: "Students", label: "View student profile details" },
  "student:create": { group: "Students", label: "Create student accounts" },
  "student:update": { group: "Students", label: "Edit student profiles" },
  "student:disable": { group: "Students", label: "Disable student accounts" },
  "student:enable": { group: "Students", label: "Enable student accounts" },
  "parent-link:list": {
    group: "Parent Links",
    label: "View parent–child links and requests",
  },
  "parent-link:create": {
    group: "Parent Links",
    label: "Link a parent to a student",
  },
  "parent-link:delete": {
    group: "Parent Links",
    label: "Unlink a parent from a student",
  },
  "parent-link:approve": {
    group: "Parent Links",
    label: "Approve parent link requests",
  },
  "parent-link:reject": {
    group: "Parent Links",
    label: "Reject parent link requests",
  },
  "guardian-report:list": {
    group: "Parent Links",
    label: "View guardian access and safety reports",
  },
  "guardian-report:resolve": {
    group: "Parent Links",
    label: "Resolve guardian safety reports",
  },
  "guardian-report:dismiss": {
    group: "Parent Links",
    label: "Dismiss guardian safety reports",
  },
  "audit:list": { group: "Audit", label: "View the admin audit log" },
} as const satisfies Record<string, { group: string; label: string }>;

export type Permission = keyof typeof PERMISSIONS;

export const PERMISSION_NAMES = Object.keys(PERMISSIONS) as [
  Permission,
  ...Permission[],
];

// Holds every permission, including ones added after a database was seeded.
export const SUPER_ADMIN_ROLE = "admin";
export const DEFAULT_ROLE = "user";

export function isPermission(value: string): value is Permission {
  return Object.hasOwn(PERMISSIONS, value);
}

// Better Auth stores several roles on a user as a comma-separated string.
export function parseRoles(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((role) => role.trim())
    .filter(Boolean);
}
