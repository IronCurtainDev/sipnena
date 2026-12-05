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
  studentId: string | null;
  relationship: GuardianRelationship;
  note: string;
}): ParentLinkRequest {
  const childName = input.childName.trim();
  if (!childName && !input.studentId) {
    throw new ParentGuardianMutationError("Enter the child's name");
  }
  const request: ParentLinkRequest = {
    id: `plink-${Date.now()}`,
    guardianId: input.guardianId,
    studentId: input.studentId,
    childName: childName || input.studentId || "",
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

export function adminRejectLinkRequest(requestId: string): void {
  updatePrototypeState((prev) => ({
    ...prev,
    parentLinkRequests: prev.parentLinkRequests.map((r) =>
      r.id === requestId
        ? {
            ...r,
            status: "rejected" as const,
            resolvedAt: new Date().toISOString(),
          }
        : r,
    ),
  }));
}
