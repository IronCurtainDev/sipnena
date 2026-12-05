import { z } from "zod";
import {
  paginationMetaSchema,
  paginationRequestSchema,
} from "../common/pagination";
import { guardianRelationshipSchema } from "./parent-links";

export const ADMIN_STUDENT_GRADES = [6, 7, 8, 9, 10, 11] as const;
export const ADMIN_STUDENT_MEDIUMS = ["si", "ta", "en"] as const;
export const ADMIN_STUDENT_STATUSES = ["active", "disabled"] as const;

const studentGradeLiteral = z.union([
  z.literal(6),
  z.literal(7),
  z.literal(8),
  z.literal(9),
  z.literal(10),
  z.literal(11),
]);

export const studentGradeSchema = z.coerce
  .number()
  .pipe(studentGradeLiteral)
  .meta({ id: "AdminStudentGrade" });

export const studentMediumSchema = z
  .enum(ADMIN_STUDENT_MEDIUMS)
  .meta({ id: "AdminStudentMedium" });

export const studentStatusSchema = z
  .enum(ADMIN_STUDENT_STATUSES)
  .meta({ id: "AdminStudentStatus" });

export const adminStudentSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    emailVerified: z.boolean(),
    grade: studentGradeSchema,
    medium: studentMediumSchema,
    avatarInitials: z.string(),
    phone: z.string().nullable(),
    notes: z.string().nullable(),
    status: studentStatusSchema,
    linkedParentsCount: z.number().int().min(0),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "AdminStudent" });

export const adminStudentGuardianSchema = z
  .object({
    linkId: z.string().min(1),
    guardianUserId: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    relationship: guardianRelationshipSchema,
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "AdminStudentGuardian" });

export const adminStudentQuizSummarySchema = z
  .object({
    sessionsPlayed: z.number().int().min(0),
    totalCorrect: z.number().int().min(0),
    bestScore: z.number().int().min(0).nullable(),
  })
  .meta({ id: "AdminStudentQuizSummary" });

export const adminStudentDetailSchema = adminStudentSchema
  .extend({
    guardians: z.array(adminStudentGuardianSchema),
    quizActivity: adminStudentQuizSummarySchema,
  })
  .meta({ id: "AdminStudentDetail" });

export const adminStudentsSummarySchema = z
  .object({
    total: z.number().int().min(0),
    active: z.number().int().min(0),
    disabled: z.number().int().min(0),
    linkedToParent: z.number().int().min(0),
  })
  .meta({ id: "AdminStudentsSummary" });

export const adminStudentsListQuerySchema = paginationRequestSchema.extend({
  search: z.string().trim().max(120).optional(),
  grade: z
    .union([z.literal("all"), studentGradeSchema])
    .optional()
    .default("all"),
  medium: z.enum(["all", ...ADMIN_STUDENT_MEDIUMS]).default("all"),
  status: z.enum(["all", ...ADMIN_STUDENT_STATUSES]).default("all"),
});

export const adminStudentsListResponseSchema = z
  .object({
    data: z.array(adminStudentSchema),
    meta: paginationMetaSchema,
    summary: adminStudentsSummarySchema,
  })
  .meta({ id: "AdminStudentsListResponse" });

export const adminStudentResponseSchema = z
  .object({ data: adminStudentSchema })
  .meta({ id: "AdminStudentResponse" });

export const adminStudentDetailResponseSchema = z
  .object({ data: adminStudentDetailSchema })
  .meta({ id: "AdminStudentDetailResponse" });

export const createAdminStudentRequestSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120),
    email: z.email("Valid email is required").max(255),
    grade: studentGradeSchema,
    medium: studentMediumSchema,
    phone: z.string().trim().max(40).optional(),
    notes: z.string().trim().max(2000).optional(),
    avatarInitials: z.string().trim().max(3).optional(),
  })
  .meta({ id: "CreateAdminStudentRequest" });

export const updateAdminStudentRequestSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120).optional(),
    email: z.email("Valid email is required").max(255).optional(),
    grade: studentGradeSchema.optional(),
    medium: studentMediumSchema.optional(),
    phone: z.string().trim().max(40).nullable().optional(),
    notes: z.string().trim().max(2000).nullable().optional(),
    avatarInitials: z.string().trim().max(3).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update",
  )
  .meta({ id: "UpdateAdminStudentRequest" });

export const adminStudentParamsSchema = z.object({
  id: z.string().min(1).max(128),
});

export type AdminStudentGrade = z.infer<typeof studentGradeSchema>;
export type AdminStudentMedium = z.infer<typeof studentMediumSchema>;
export type AdminStudentStatus = z.infer<typeof studentStatusSchema>;
export type AdminStudent = z.infer<typeof adminStudentSchema>;
export type AdminStudentDetail = z.infer<typeof adminStudentDetailSchema>;
export type AdminStudentsSummary = z.infer<typeof adminStudentsSummarySchema>;
export type AdminStudentsListQuery = z.infer<
  typeof adminStudentsListQuerySchema
>;
export type CreateAdminStudentRequest = z.infer<
  typeof createAdminStudentRequestSchema
>;
export type UpdateAdminStudentRequest = z.infer<
  typeof updateAdminStudentRequestSchema
>;
