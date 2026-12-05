import { z } from "zod";
import {
  paginationMetaSchema,
  paginationRequestSchema,
} from "../common/pagination";
import { fileSchema } from "../files/schemas";
import {
  adminGuardianReportSchema,
  adminParentLinkRequestSchema,
} from "./parent-links";

export const adminFileSchema = fileSchema
  .extend({
    ownerId: z.string(),
    ownerEmail: z.email(),
    ownerName: z.string(),
  })
  .meta({ id: "AdminFile" });

export const adminFilesListResponseSchema = z
  .object({
    data: z.array(adminFileSchema),
    meta: paginationMetaSchema,
  })
  .meta({ id: "AdminFilesListResponse" });

export const ADMIN_AUDIT_TARGET_TYPES = [
  "user",
  "file",
  "role",
  "teacher",
  "student",
  "parent-link",
  "parent-link-request",
  "guardian-report",
] as const;

export const adminAuditTargetTypeSchema = z
  .enum(ADMIN_AUDIT_TARGET_TYPES)
  .meta({ id: "AdminAuditTargetType" });

export const adminAuditEntrySchema = z
  .object({
    id: z.string().min(1),
    actorUserId: z.string().min(1),
    actorName: z.string().nullable(),
    actorEmail: z.email().nullable(),
    action: z.string().min(1),
    targetType: z.string().min(1),
    targetId: z.string().nullable(),
    requestId: z.string().nullable(),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "AdminAuditEntry" });

export const adminAuditListQuerySchema = paginationRequestSchema.extend({
  targetType: z.enum(["all", ...ADMIN_AUDIT_TARGET_TYPES]).default("all"),
  action: z.string().trim().max(80).optional(),
});

export const adminAuditListResponseSchema = z
  .object({
    data: z.array(adminAuditEntrySchema),
    meta: paginationMetaSchema,
  })
  .meta({ id: "AdminAuditListResponse" });

export const adminOverviewSchema = z
  .object({
    teachers: z
      .object({
        total: z.number().int().min(0),
        active: z.number().int().min(0),
        disabled: z.number().int().min(0),
      })
      .nullable(),
    students: z
      .object({
        total: z.number().int().min(0),
        active: z.number().int().min(0),
        disabled: z.number().int().min(0),
      })
      .nullable(),
    parentLinks: z
      .object({
        activeLinks: z.number().int().min(0),
        pendingRequests: z.number().int().min(0),
        pendingPreview: z.array(adminParentLinkRequestSchema),
      })
      .nullable(),
    guardianReports: z
      .object({
        openReports: z.number().int().min(0),
        openPreview: z.array(adminGuardianReportSchema),
      })
      .nullable(),
  })
  .meta({ id: "AdminOverview" });

export const adminOverviewResponseSchema = z
  .object({ data: adminOverviewSchema })
  .meta({ id: "AdminOverviewResponse" });

export type AdminFile = z.infer<typeof adminFileSchema>;
export type AdminAuditTargetType = z.infer<typeof adminAuditTargetTypeSchema>;
export type AdminAuditEntry = z.infer<typeof adminAuditEntrySchema>;
export type AdminAuditListQuery = z.infer<typeof adminAuditListQuerySchema>;
export type AdminOverview = z.infer<typeof adminOverviewSchema>;
