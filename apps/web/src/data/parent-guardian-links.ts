import {
  SEED_PARENT_GUARDIAN_LINKS,
  SEED_PARENT_GUARDIANS,
} from "./parent-guardian-seed";
import type {
  GuardianIssueReason,
  GuardianIssueStatus,
  GuardianRelationship,
  ParentGuardianAccount,
  ParentGuardianLink,
  ParentGuardianReport,
  ParentLinkRequest,
} from "./parent-link-types";

export type {
  GuardianIssueReason,
  GuardianIssueStatus,
  GuardianRelationship,
  ParentGuardianAccount,
  ParentGuardianLink,
  ParentGuardianReport,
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
      return guardian ? { guardian, relationship: l.relationship } : null;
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
  if (!Array.isArray(stored)) {
    return [...SEED_PARENT_GUARDIAN_LINKS];
  }
  const seen = new Set<string>();
  const valid: ParentGuardianLink[] = [];
  for (const item of stored) {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.guardianId !== "string" ||
      typeof item.studentId !== "string"
    ) {
      continue;
    }
    const key = `${item.guardianId}:${item.studentId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    valid.push(item);
  }
  return valid;
}

export interface CoGuardianAccessEntry {
  guardian: ParentGuardianAccount;
  sharedChildren: Array<{
    studentId: string;
    studentName: string;
    relationship: GuardianRelationship;
  }>;
}

/**
 * Other parents/guardians who share access to at least one of THIS guardian's linked children.
 * Never returns guardians of unrelated students.
 */
export function getCoGuardiansAcrossChildren(
  guardians: ParentGuardianAccount[],
  links: ParentGuardianLink[],
  linkedChildren: Array<{ id: string; name: string }>,
  excludeGuardianId: string,
): CoGuardianAccessEntry[] {
  const byGuardian = new Map<string, CoGuardianAccessEntry>();
  for (const child of linkedChildren) {
    const others = getCoGuardiansForChild(
      guardians,
      links,
      child.id,
      excludeGuardianId,
    );
    for (const { guardian, relationship } of others) {
      const existing = byGuardian.get(guardian.id);
      const entry = {
        studentId: child.id,
        studentName: child.name,
        relationship,
      };
      if (existing) {
        existing.sharedChildren.push(entry);
      } else {
        byGuardian.set(guardian.id, {
          guardian,
          sharedChildren: [entry],
        });
      }
    }
  }
  return Array.from(byGuardian.values());
}

/** Mask an email address for co-guardian display so full personal email is not exposed. */
export function maskGuardianEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "";
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

const VALID_REPORT_REASONS = new Set<GuardianIssueReason>([
  "unrecognized-person",
  "remove-access",
  "wrong-relationship",
  "privacy-concern",
  "other",
]);
const VALID_REPORT_STATUSES = new Set<GuardianIssueStatus>([
  "open",
  "resolved",
  "dismissed",
]);

export function normalizeGuardianReports(
  stored: ParentGuardianReport[] | undefined,
): ParentGuardianReport[] {
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((item): item is ParentGuardianReport =>
      Boolean(item && typeof item === "object" && typeof item.id === "string"),
    )
    .map((item) => ({
      ...item,
      targetGuardianId:
        typeof item.targetGuardianId === "string" && item.targetGuardianId
          ? item.targetGuardianId
          : null,
      targetGuardianName:
        typeof item.targetGuardianName === "string"
          ? item.targetGuardianName
          : "",
      reason: VALID_REPORT_REASONS.has(item.reason) ? item.reason : "other",
      status: VALID_REPORT_STATUSES.has(item.status) ? item.status : "open",
      details: typeof item.details === "string" ? item.details : "",
      resolutionNote:
        typeof item.resolutionNote === "string" && item.resolutionNote.trim()
          ? item.resolutionNote.trim()
          : undefined,
    }));
}

const VALID_MEDIUMS = new Set(["si", "ta", "en"]);

export function normalizeLinkRequests(
  stored: ParentLinkRequest[] | undefined,
): ParentLinkRequest[] {
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((item): item is ParentLinkRequest =>
      Boolean(item && typeof item === "object"),
    )
    .map((item) => {
      const rawGrade = Number(item.childGrade);
      const childGrade =
        Number.isFinite(rawGrade) && rawGrade >= 6 && rawGrade <= 11
          ? rawGrade
          : undefined;
      const childEmail =
        typeof item.childEmail === "string" && item.childEmail.trim()
          ? item.childEmail.trim()
          : undefined;
      const childMedium =
        typeof item.childMedium === "string" &&
        VALID_MEDIUMS.has(item.childMedium)
          ? item.childMedium
          : undefined;
      const contactPhone =
        typeof item.contactPhone === "string" && item.contactPhone.trim()
          ? item.contactPhone.trim()
          : undefined;
      const rejectionReason =
        typeof item.rejectionReason === "string" && item.rejectionReason.trim()
          ? item.rejectionReason.trim()
          : undefined;
      return {
        ...item,
        studentId:
          item.status === "linked" && typeof item.studentId === "string"
            ? item.studentId
            : null,
        childName: typeof item.childName === "string" ? item.childName : "",
        childEmail,
        childGrade,
        childMedium,
        contactPhone,
        rejectionReason,
        note: typeof item.note === "string" ? item.note : "",
      };
    });
}
