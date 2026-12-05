import { z } from "zod";
import {
  paginationMetaSchema,
  paginationRequestSchema,
} from "../common/pagination";

export const ADMIN_TEACHER_STATUSES = ["active", "disabled"] as const;

export const teacherStatusSchema = z
  .enum(ADMIN_TEACHER_STATUSES)
  .meta({ id: "AdminTeacherStatus" });

const avatarUrlSchema = z
  .string()
  .trim()
  .max(300_000)
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("https://") ||
      value.startsWith("http://") ||
      value.startsWith("data:image/"),
    "Avatar must be an image upload or HTTP(S) URL",
  );

export const adminTeacherSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    emailVerified: z.boolean(),
    subjects: z.array(z.string().min(1)),
    bio: z.string().nullable(),
    phone: z.string().nullable(),
    avatarInitials: z.string(),
    avatarUrl: z.string().nullable(),
    status: teacherStatusSchema,
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "AdminTeacher" });

export const adminTeachersSummarySchema = z
  .object({
    total: z.number().int().min(0),
    active: z.number().int().min(0),
    disabled: z.number().int().min(0),
    subjectsCount: z.number().int().min(0),
  })
  .meta({ id: "AdminTeachersSummary" });

export const adminTeachersListQuerySchema = paginationRequestSchema.extend({
  search: z.string().trim().max(120).optional(),
  status: z.enum(["all", ...ADMIN_TEACHER_STATUSES]).default("all"),
});

export const adminTeachersListResponseSchema = z
  .object({
    data: z.array(adminTeacherSchema),
    meta: paginationMetaSchema,
    summary: adminTeachersSummarySchema,
  })
  .meta({ id: "AdminTeachersListResponse" });

export const adminTeacherResponseSchema = z
  .object({ data: adminTeacherSchema })
  .meta({ id: "AdminTeacherResponse" });

export const createAdminTeacherRequestSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120),
    email: z.email("Valid email is required").max(255),
    subjects: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
    bio: z.string().trim().max(2000).optional(),
    phone: z.string().trim().max(40).optional(),
    avatarInitials: z.string().trim().max(3).optional(),
    avatarUrl: avatarUrlSchema.optional(),
  })
  .meta({ id: "CreateAdminTeacherRequest" });

export const updateAdminTeacherRequestSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120).optional(),
    email: z.email("Valid email is required").max(255).optional(),
    subjects: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
    bio: z.string().trim().max(2000).nullable().optional(),
    phone: z.string().trim().max(40).nullable().optional(),
    avatarInitials: z.string().trim().max(3).optional(),
    avatarUrl: avatarUrlSchema.nullable().optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update",
  )
  .meta({ id: "UpdateAdminTeacherRequest" });

export const adminTeacherParamsSchema = z.object({
  id: z.string().min(1).max(128),
});

export type AdminTeacherStatus = z.infer<typeof teacherStatusSchema>;
export type AdminTeacher = z.infer<typeof adminTeacherSchema>;
export type AdminTeachersSummary = z.infer<typeof adminTeachersSummarySchema>;
export type AdminTeachersListQuery = z.infer<
  typeof adminTeachersListQuerySchema
>;
export type CreateAdminTeacherRequest = z.infer<
  typeof createAdminTeacherRequestSchema
>;
export type UpdateAdminTeacherRequest = z.infer<
  typeof updateAdminTeacherRequestSchema
>;
