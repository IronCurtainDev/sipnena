import { z } from "zod";
import {
  paginationMetaSchema,
  paginationRequestSchema,
} from "../common/pagination";

export const GUARDIAN_RELATIONSHIPS = ["mother", "father", "guardian"] as const;
export const PARENT_LINK_REQUEST_STATUSES = [
  "pending",
  "linked",
  "rejected",
] as const;
export const GUARDIAN_ISSUE_REASONS = [
  "unrecognized-person",
  "remove-access",
  "wrong-relationship",
  "privacy-concern",
  "other",
] as const;
export const GUARDIAN_ISSUE_STATUSES = [
  "open",
  "resolved",
  "dismissed",
] as const;

export const guardianRelationshipSchema = z
  .enum(GUARDIAN_RELATIONSHIPS)
  .meta({ id: "GuardianRelationship" });

export const parentLinkRequestStatusSchema = z
  .enum(PARENT_LINK_REQUEST_STATUSES)
  .meta({ id: "ParentLinkRequestStatus" });

export const guardianIssueReasonSchema = z
  .enum(GUARDIAN_ISSUE_REASONS)
  .meta({ id: "GuardianIssueReason" });

export const guardianIssueStatusSchema = z
  .enum(GUARDIAN_ISSUE_STATUSES)
  .meta({ id: "GuardianIssueStatus" });

export const adminParentAccountSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    initials: z.string(),
    linkedChildrenCount: z.number().int().min(0),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "AdminParentAccount" });

export const adminParentsListQuerySchema = paginationRequestSchema.extend({
  search: z.string().trim().max(120).optional(),
});

export const adminParentsListResponseSchema = z
  .object({
    data: z.array(adminParentAccountSchema),
    meta: paginationMetaSchema,
  })
  .meta({ id: "AdminParentsListResponse" });

export const createAdminParentRequestSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120),
    email: z.email("Valid email is required").max(255),
  })
  .meta({ id: "CreateAdminParentRequest" });

export const adminParentAccountResponseSchema = z
  .object({ data: adminParentAccountSchema })
  .meta({ id: "AdminParentAccountResponse" });

export const adminParentLinkSchema = z
  .object({
    id: z.string().min(1),
    guardianUserId: z.string().min(1),
    guardianName: z.string().min(1),
    guardianEmail: z.email(),
    studentUserId: z.string().min(1),
    studentName: z.string().min(1),
    studentEmail: z.email(),
    studentGrade: z.number().int().min(6).max(11).nullable(),
    studentMedium: z.enum(["si", "ta", "en"]).nullable(),
    relationship: guardianRelationshipSchema,
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "AdminParentLink" });

export const adminParentLinksSummarySchema = z
  .object({
    activeLinks: z.number().int().min(0),
    linkedParents: z.number().int().min(0),
    linkedStudents: z.number().int().min(0),
  })
  .meta({ id: "AdminParentLinksSummary" });

export const adminParentLinksListQuerySchema = paginationRequestSchema.extend({
  search: z.string().trim().max(120).optional(),
  relationship: z.enum(["all", ...GUARDIAN_RELATIONSHIPS]).default("all"),
});

export const adminParentLinksListResponseSchema = z
  .object({
    data: z.array(adminParentLinkSchema),
    meta: paginationMetaSchema,
    summary: adminParentLinksSummarySchema,
  })
  .meta({ id: "AdminParentLinksListResponse" });

export const createAdminParentLinkRequestSchema = z
  .object({
    guardianUserId: z.string().min(1),
    studentUserId: z.string().min(1),
    relationship: guardianRelationshipSchema,
  })
  .meta({ id: "CreateAdminParentLinkRequest" });

export const adminParentLinkResponseSchema = z
  .object({ data: adminParentLinkSchema })
  .meta({ id: "AdminParentLinkResponse" });

export const adminParentLinkRequestSchema = z
  .object({
    id: z.string().min(1),
    guardianUserId: z.string().min(1),
    guardianName: z.string().min(1),
    guardianEmail: z.email(),
    guardianInitials: z.string(),
    studentUserId: z.string().nullable(),
    matchedStudentName: z.string().nullable(),
    childName: z.string().min(1),
    childEmail: z.string().nullable(),
    childGrade: z.number().int().min(6).max(11).nullable(),
    childMedium: z.enum(["si", "ta", "en"]).nullable(),
    contactPhone: z.string().nullable(),
    relationship: guardianRelationshipSchema,
    note: z.string(),
    status: parentLinkRequestStatusSchema,
    rejectionReason: z.string().nullable(),
    createdAt: z.iso.datetime(),
    resolvedAt: z.iso.datetime().nullable(),
  })
  .meta({ id: "AdminParentLinkRequest" });

export const adminParentLinkRequestsCountsSchema = z
  .object({
    pending: z.number().int().min(0),
    linked: z.number().int().min(0),
    rejected: z.number().int().min(0),
  })
  .meta({ id: "AdminParentLinkRequestsCounts" });

export const adminParentLinkRequestsQuerySchema =
  paginationRequestSchema.extend({
    status: parentLinkRequestStatusSchema.default("pending"),
  });

export const adminParentLinkRequestsListResponseSchema = z
  .object({
    data: z.array(adminParentLinkRequestSchema),
    meta: paginationMetaSchema,
    counts: adminParentLinkRequestsCountsSchema,
  })
  .meta({ id: "AdminParentLinkRequestsListResponse" });

export const approveParentLinkRequestSchema = z
  .object({
    studentUserId: z.string().min(1),
    relationship: guardianRelationshipSchema.optional(),
  })
  .meta({ id: "ApproveParentLinkRequest" });

export const rejectParentLinkRequestSchema = z
  .object({
    reason: z.string().trim().max(500).optional(),
  })
  .meta({ id: "RejectParentLinkRequest" });

export const adminParentLinkRequestResponseSchema = z
  .object({ data: adminParentLinkRequestSchema })
  .meta({ id: "AdminParentLinkRequestResponse" });

export const adminGuardianReportSchema = z
  .object({
    id: z.string().min(1),
    reporterGuardianUserId: z.string().min(1),
    reporterName: z.string().min(1),
    reporterEmail: z.email(),
    studentUserId: z.string().min(1),
    studentName: z.string().min(1),
    targetGuardianUserId: z.string().nullable(),
    targetGuardianName: z.string(),
    targetGuardianEmail: z.email().nullable(),
    targetStillLinked: z.boolean(),
    reason: guardianIssueReasonSchema,
    details: z.string().min(1),
    status: guardianIssueStatusSchema,
    resolutionNote: z.string().nullable(),
    createdAt: z.iso.datetime(),
    resolvedAt: z.iso.datetime().nullable(),
  })
  .meta({ id: "AdminGuardianReport" });

export const adminGuardianReportsCountsSchema = z
  .object({
    open: z.number().int().min(0),
    closed: z.number().int().min(0),
  })
  .meta({ id: "AdminGuardianReportsCounts" });

export const adminGuardianReportsQuerySchema = paginationRequestSchema.extend({
  status: z.enum(["open", "closed"]).default("open"),
});

export const adminGuardianReportsListResponseSchema = z
  .object({
    data: z.array(adminGuardianReportSchema),
    meta: paginationMetaSchema,
    counts: adminGuardianReportsCountsSchema,
  })
  .meta({ id: "AdminGuardianReportsListResponse" });

export const resolveGuardianReportSchema = z
  .object({
    resolutionNote: z.string().trim().max(1000).optional(),
    unlinkTarget: z.boolean().default(false),
  })
  .meta({ id: "ResolveGuardianReportRequest" });

export const dismissGuardianReportSchema = z
  .object({
    resolutionNote: z.string().trim().max(1000).optional(),
  })
  .meta({ id: "DismissGuardianReportRequest" });

export const adminGuardianReportResponseSchema = z
  .object({ data: adminGuardianReportSchema })
  .meta({ id: "AdminGuardianReportResponse" });

export const adminRecordIdParamsSchema = z.object({
  id: z.string().min(1).max(128),
});

export type AdminGuardianRelationship = z.infer<
  typeof guardianRelationshipSchema
>;
export type AdminParentLinkRequestStatus = z.infer<
  typeof parentLinkRequestStatusSchema
>;
export type AdminGuardianIssueReason = z.infer<
  typeof guardianIssueReasonSchema
>;
export type AdminGuardianIssueStatus = z.infer<
  typeof guardianIssueStatusSchema
>;
export type AdminParentAccount = z.infer<typeof adminParentAccountSchema>;
export type AdminParentLink = z.infer<typeof adminParentLinkSchema>;
export type AdminParentLinksSummary = z.infer<
  typeof adminParentLinksSummarySchema
>;
export type AdminParentLinkRequest = z.infer<
  typeof adminParentLinkRequestSchema
>;
export type AdminParentLinkRequestsCounts = z.infer<
  typeof adminParentLinkRequestsCountsSchema
>;
export type AdminGuardianReport = z.infer<typeof adminGuardianReportSchema>;
export type AdminGuardianReportsCounts = z.infer<
  typeof adminGuardianReportsCountsSchema
>;
export type CreateAdminParentRequest = z.infer<
  typeof createAdminParentRequestSchema
>;
export type CreateAdminParentLinkRequest = z.infer<
  typeof createAdminParentLinkRequestSchema
>;
export type ApproveParentLinkRequest = z.infer<
  typeof approveParentLinkRequestSchema
>;
export type RejectParentLinkRequest = z.infer<
  typeof rejectParentLinkRequestSchema
>;
export type ResolveGuardianReportRequest = z.infer<
  typeof resolveGuardianReportSchema
>;
export type DismissGuardianReportRequest = z.infer<
  typeof dismissGuardianReportSchema
>;
