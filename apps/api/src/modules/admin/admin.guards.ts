import { DEFAULT_ROLE, SUPER_ADMIN_ROLE, parseRoles } from "@repo/contracts";
import { AppError } from "../../lib/errors";

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function normalizeSubjects(subjects: readonly string[]) {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of subjects) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

export function parseSubjectsJson(raw: string) {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export function mergeRoleList(
  existingRole: string | null | undefined,
  requiredRoles: readonly string[],
) {
  const current = parseRoles(existingRole);
  const next = new Set(current.length ? current : [DEFAULT_ROLE]);
  for (const roleName of requiredRoles) next.add(roleName);
  next.add(DEFAULT_ROLE);
  return [...next].join(",");
}

export function assertCanEditTargetUser(
  actorRole: unknown,
  targetRole: string | null | undefined,
) {
  const targetIsSuper = parseRoles(targetRole).includes(SUPER_ADMIN_ROLE);
  if (!targetIsSuper) return;
  const actorIsSuper = parseRoles(actorRole).includes(SUPER_ADMIN_ROLE);
  if (!actorIsSuper) {
    throw new AppError(
      "FORBIDDEN",
      "Only a super-admin can change a super-admin account",
      403,
    );
  }
}

export function assertCanDisableTargetUser(
  actorId: string,
  actorRole: unknown,
  targetId: string,
  targetRole: string | null | undefined,
) {
  if (actorId === targetId) {
    throw new AppError(
      "FORBIDDEN",
      "You cannot disable your own account from admin tools",
      403,
    );
  }
  if (parseRoles(targetRole).includes(SUPER_ADMIN_ROLE)) {
    throw new AppError(
      "FORBIDDEN",
      "Super-admin accounts must be managed through the Users recovery flow",
      403,
    );
  }
  assertCanEditTargetUser(actorRole, targetRole);
}
