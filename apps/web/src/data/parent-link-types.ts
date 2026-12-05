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

export type GuardianIssueReason =
  | "unrecognized-person"
  | "remove-access"
  | "wrong-relationship"
  | "privacy-concern"
  | "other";

export type GuardianIssueStatus = "open" | "resolved" | "dismissed";

export interface ParentGuardianReport {
  id: string;
  reporterGuardianId: string;
  studentId: string;
  studentName: string;
  targetGuardianId: string | null;
  targetGuardianName: string;
  reason: GuardianIssueReason;
  details: string;
  status: GuardianIssueStatus;
  resolutionNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface ParentLinkRequest {
  id: string;
  guardianId: string;
  /** Always null when created by a parent; populated only by school admin on approval. */
  studentId: string | null;
  /** Free-text child full name submitted by parent for school verification. */
  childName: string;
  /** Optional free-text student login email submitted by parent (never verified on parent side). */
  childEmail?: string;
  /** Optional grade (6–11) submitted by parent to help school staff verify identity. */
  childGrade?: number;
  /** Optional study medium submitted by parent ("si" | "ta" | "en"). */
  childMedium?: "si" | "ta" | "en";
  /** Optional parent phone/WhatsApp number for school staff callback verification. */
  contactPhone?: string;
  relationship: GuardianRelationship;
  note: string;
  status: ParentLinkRequestStatus;
  /** Optional reason entered by admin when rejecting a request. */
  rejectionReason?: string;
  createdAt: string;
  resolvedAt?: string;
}
