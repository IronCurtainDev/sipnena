/** Local prototype types for guardian accounts, links, and school link requests. */

export type GuardianRelationship = "mother" | "father" | "guardian";

export type ParentLinkRequestStatus = "pending" | "linked" | "rejected";

export interface ParentGuardianAccount {
  id: string;
  name: string;
  email: string;
  shortName: string;
  initials: string;
  /** Prototype local login only — not Better Auth. */
  password?: string;
}

export interface ParentGuardianLink {
  guardianId: string;
  studentId: string;
  relationship: GuardianRelationship;
}

export interface ParentLinkRequest {
  id: string;
  guardianId: string;
  /** Preferred: exact student id when known. */
  studentId: string | null;
  /** Free-text child name for school ops when id unknown. */
  childName: string;
  relationship: GuardianRelationship;
  note: string;
  status: ParentLinkRequestStatus;
  createdAt: string;
  resolvedAt?: string;
}
