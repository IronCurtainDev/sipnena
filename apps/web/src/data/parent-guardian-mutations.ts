import {
  readPrototypeState,
  updatePrototypeState,
} from "@/lib/prototype-state";
import {
  getLinkForGuardianChild,
  initialsFromName,
  shortNameFromFull,
} from "./parent-guardian-links";
import type {
  GuardianRelationship,
  ParentGuardianAccount,
  ParentLinkRequest,
} from "./parent-link-types";

export class ParentGuardianMutationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParentGuardianMutationError";
  }
}

export function registerParentGuardianAccount(input: {
  name: string;
  email: string;
  password: string;
}): ParentGuardianAccount {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!name) throw new ParentGuardianMutationError("Name is required");
  if (!email.includes("@")) {
    throw new ParentGuardianMutationError("Valid email is required");
  }
  if (input.password.length < 8) {
    throw new ParentGuardianMutationError(
      "Password must be at least 8 characters",
    );
  }

  const existing = readPrototypeState();
  if (existing.parentGuardians.some((g) => g.email.toLowerCase() === email)) {
    throw new ParentGuardianMutationError("That email is already registered");
  }

  const id = `guard-${Date.now()}`;
  const guardian: ParentGuardianAccount = {
    id,
    name,
    email,
    shortName: shortNameFromFull(name),
    initials: initialsFromName(name),
    password: input.password,
  };

  updatePrototypeState((prev) => ({
    ...prev,
    role: "parent",
    activeGuardianId: id,
    parentGuardians: [guardian, ...prev.parentGuardians],
  }));

  return guardian;
}

export function loginParentGuardianAccount(
  email: string,
  password: string,
): ParentGuardianAccount {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) {
    throw new ParentGuardianMutationError("Valid email is required");
  }
  if (!password) {
    throw new ParentGuardianMutationError("Password is required");
  }

  const state = readPrototypeState();
  const guardian = state.parentGuardians.find(
    (g) => g.email.toLowerCase() === normalized,
  );
  if (!guardian || guardian.password !== password) {
    throw new ParentGuardianMutationError("Invalid email or password");
  }

  updatePrototypeState((prev) => ({
    ...prev,
    role: "parent",
    activeGuardianId: guardian.id,
  }));

  return guardian;
}

export function createParentLinkRequest(input: {
  guardianId: string;
  childName: string;
  childEmail?: string;
  childGrade?: number;
  childMedium?: "si" | "ta" | "en";
  contactPhone?: string;
  relationship: GuardianRelationship;
  note: string;
}): ParentLinkRequest {
  const childName = input.childName.trim();
  if (!childName) {
    throw new ParentGuardianMutationError("Enter your child's full name");
  }
  const childEmail = input.childEmail?.trim().toLowerCase() || undefined;
  if (childEmail && !childEmail.includes("@")) {
    throw new ParentGuardianMutationError(
      "Enter a valid student login email or leave it blank",
    );
  }
  const childGrade =
    typeof input.childGrade === "number" &&
    input.childGrade >= 6 &&
    input.childGrade <= 11
      ? input.childGrade
      : undefined;
  const childMedium =
    input.childMedium === "si" ||
    input.childMedium === "ta" ||
    input.childMedium === "en"
      ? input.childMedium
      : undefined;
  const contactPhone = input.contactPhone?.trim() || undefined;

  // Prevent accidental duplicate pending submission for THIS guardian only
  // (never checks global students — zero existence oracle).
  const existing = readPrototypeState();
  const duplicate = existing.parentLinkRequests.some(
    (r) =>
      r.guardianId === input.guardianId &&
      r.status === "pending" &&
      r.childName.trim().toLowerCase() === childName.toLowerCase() &&
      (r.childEmail?.trim().toLowerCase() ?? "") === (childEmail ?? ""),
  );
  if (duplicate) {
    throw new ParentGuardianMutationError(
      "You already have a pending request with those details. Wait for school staff to review it or cancel the existing request first.",
    );
  }

  // Privacy invariant: parents never pick or look up a studentId.
  // Only school staff match and assign studentId when approving the request.
  const request: ParentLinkRequest = {
    id: `plink-${Date.now()}`,
    guardianId: input.guardianId,
    studentId: null,
    childName,
    childEmail,
    childGrade,
    childMedium,
    contactPhone,
    relationship: input.relationship,
    note: input.note.trim(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  updatePrototypeState((prev) => ({
    ...prev,
    parentLinkRequests: [request, ...prev.parentLinkRequests],
  }));
  return request;
}

export function cancelParentLinkRequest(
  guardianId: string,
  requestId: string,
): void {
  updatePrototypeState((prev) => ({
    ...prev,
    parentLinkRequests: prev.parentLinkRequests.filter(
      (r) =>
        !(
          r.id === requestId &&
          r.guardianId === guardianId &&
          r.status === "pending"
        ),
    ),
  }));
}

export function adminLinkParentToChild(input: {
  guardianId: string;
  studentId: string;
  relationship: GuardianRelationship;
  requestId?: string;
}): void {
  updatePrototypeState((prev) => {
    const exists = getLinkForGuardianChild(
      prev.parentGuardianLinks,
      input.guardianId,
      input.studentId,
    );
    const links = exists
      ? prev.parentGuardianLinks.map((l) =>
          l.guardianId === input.guardianId && l.studentId === input.studentId
            ? { ...l, relationship: input.relationship }
            : l,
        )
      : [
          {
            guardianId: input.guardianId,
            studentId: input.studentId,
            relationship: input.relationship,
          },
          ...prev.parentGuardianLinks,
        ];

    const now = new Date().toISOString();
    const requests = prev.parentLinkRequests.map((r) => {
      if (input.requestId && r.id === input.requestId) {
        return {
          ...r,
          status: "linked" as const,
          resolvedAt: now,
          studentId: input.studentId,
        };
      }
      if (
        !input.requestId &&
        r.status === "pending" &&
        r.guardianId === input.guardianId &&
        (r.studentId === input.studentId ||
          r.childName.toLowerCase() === input.studentId.toLowerCase())
      ) {
        return {
          ...r,
          status: "linked" as const,
          resolvedAt: now,
          studentId: input.studentId,
        };
      }
      return r;
    });

    return {
      ...prev,
      parentGuardianLinks: links,
      parentLinkRequests: requests,
    };
  });
}

export function adminUnlinkParentFromChild(
  guardianId: string,
  studentId: string,
): void {
  updatePrototypeState((prev) => ({
    ...prev,
    parentGuardianLinks: prev.parentGuardianLinks.filter(
      (l) => !(l.guardianId === guardianId && l.studentId === studentId),
    ),
  }));
}

export function adminRejectLinkRequest(
  requestId: string,
  reason?: string,
): void {
  const trimmedReason = reason?.trim() || undefined;
  updatePrototypeState((prev) => ({
    ...prev,
    parentLinkRequests: prev.parentLinkRequests.map((r) =>
      r.id === requestId
        ? {
            ...r,
            status: "rejected" as const,
            rejectionReason: trimmedReason,
            resolvedAt: new Date().toISOString(),
          }
        : r,
    ),
  }));
}
