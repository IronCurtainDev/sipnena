import { parseRoles } from "@repo/contracts";
import {
  createAdminUser,
  listAdminUsers,
  setUserRoles,
} from "@/features/admin/api";

/**
 * Best-effort sync of an Admin-registered teacher to Better Auth (D1) without
 * a password so Google sign-in with the exact same email receives the `teacher`
 * role automatically. Silently skips when the current browser is not signed
 * into a Better Auth admin session.
 */
export async function syncTeacherAuthAccount(input: {
  name: string;
  email: string;
}): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  if (!email || !name) return;

  try {
    await createAdminUser({
      name,
      email,
      role: ["teacher", "user"],
      data: { emailVerified: true },
    });
    return;
  } catch {
    // User may already exist in Better Auth (or admin API session unavailable).
  }

  try {
    const found = await listAdminUsers({
      search: email,
      searchField: "email",
    });
    const match = found.users.find((u) => u.email.toLowerCase() === email);
    if (!match) return;
    const roles = parseRoles(match.role);
    if (roles.includes("teacher")) return;
    const nextRoles = Array.from(new Set([...roles, "teacher", "user"]));
    await setUserRoles(match.id, nextRoles);
  } catch {
    // Ignore when no Better Auth admin session is active.
  }
}
