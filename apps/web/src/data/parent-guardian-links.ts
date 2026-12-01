import {
  DEFAULT_ACTIVE_GUARDIAN_ID,
  SEED_PARENT_GUARDIAN_LINKS,
  SEED_PARENT_GUARDIANS,
} from "./parent-guardian-seed";
import type {
  GuardianRelationship,
  ParentGuardianAccount,
  ParentGuardianLink,
  ParentLinkRequest,
} from "./parent-link-types";

export type {
  GuardianRelationship,
  ParentGuardianAccount,
  ParentGuardianLink,
  ParentLinkRequest,
  ParentLinkRequestStatus,
} from "./parent-link-types";

export { DEFAULT_ACTIVE_GUARDIAN_ID } from "./parent-guardian-seed";

/** @deprecated Prefer getParentGuardians(state) — kept for seed imports. */
export const PARENT_GUARDIANS = SEED_PARENT_GUARDIANS;

/** @deprecated Prefer getParentGuardianLinks(state). */
export const PARENT_GUARDIAN_LINKS = SEED_PARENT_GUARDIAN_LINKS;

export function getGuardianById(
  guardians: ParentGuardianAccount[],
  guardianId: string,
): ParentGuardianAccount | undefined {
  return guardians.find((g) => g.id === guardianId);
}

export function getLinksForGuardian(
  links: ParentGuardianLink[],
  guardianId: string,
): ParentGuardianLink[] {
  return links.filter((l) => l.guardianId === guardianId);
}

export function getLinkForGuardianChild(
  links: ParentGuardianLink[],
  guardianId: string,
  studentId: string,
): ParentGuardianLink | undefined {
  return links.find(
    (l) => l.guardianId === guardianId && l.studentId === studentId,
  );
}

export function getCoGuardiansForChild(
  guardians: ParentGuardianAccount[],
  links: ParentGuardianLink[],
  studentId: string,
  excludeGuardianId: string,
): Array<{
  guardian: ParentGuardianAccount;
  relationship: GuardianRelationship;
}> {
  return links
    .filter(
      (l) => l.studentId === studentId && l.guardianId !== excludeGuardianId,
    )
    .map((l) => {
      const guardian = getGuardianById(guardians, l.guardianId);
      return guardian
        ? { guardian, relationship: l.relationship }
        : null;
    })
    .filter(
      (
        row,
      ): row is {
        guardian: ParentGuardianAccount;
        relationship: GuardianRelationship;
      } => Boolean(row),
    );
}

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "P";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function shortNameFromFull(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "Guardian";
  const first = trimmed.split(/\s+/)[0] ?? trimmed;
  return first;
}

export function mergeSeedGuardians(
  stored: ParentGuardianAccount[] | undefined,
): ParentGuardianAccount[] {
  const list: ParentGuardianAccount[] = Array.isArray(stored)
    ? stored.map((g) => ({
        ...g,
        password: typeof g.password === "string" ? g.password : undefined,
      }))
    : [];
  const byId = new Map(list.map((g) => [g.id, g] as const));
  for (const seed of SEED_PARENT_GUARDIANS) {
    const existing = byId.get(seed.id);
    if (!existing) {
      list.push(seed);
      byId.set(seed.id, seed);
      continue;
    }
    if (!existing.password && seed.password) {
      existing.password = seed.password;
    }
  }
  return list;
}

export function mergeSeedLinks(
  stored: ParentGuardianLink[] | undefined,
): ParentGuardianLink[] {
  const list = Array.isArray(stored) ? [...stored] : [];
  const key = (l: ParentGuardianLink) => `${l.guardianId}:${l.studentId}`;
  const keys = new Set(list.map(key));
  for (const seed of SEED_PARENT_GUARDIAN_LINKS) {
    if (!keys.has(key(seed))) list.push(seed);
  }
  return list;
}

export function normalizeLinkRequests(
  stored: ParentLinkRequest[] | undefined,
): ParentLinkRequest[] {
  return Array.isArray(stored) ? stored : [];
}
