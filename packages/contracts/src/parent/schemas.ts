import { z } from "zod";
import {
  guardianRelationshipSchema,
  parentLinkRequestStatusSchema,
} from "../admin/parent-links";
import { courseGradeSchema, courseMediumSchema } from "../courses/schemas";

export const parentChildSchema = z
  .object({
    studentUserId: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    grade: courseGradeSchema.nullable(),
    medium: courseMediumSchema.nullable(),
    relationship: z.string().min(1),
    linkedAt: z.iso.datetime(),
  })
  .meta({ id: "ParentChild" });

export const parentMeSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    children: z.array(parentChildSchema),
  })
  .meta({ id: "ParentMe" });

export const parentChildCourseSchema = z
  .object({
    courseId: z.string().min(1),
    title: z.string().min(1),
    subject: z.string().min(1),
    grade: courseGradeSchema,
    medium: courseMediumSchema,
    status: z.string().min(1),
    enrolledAt: z.iso.datetime(),
    completedLessons: z.number().int().nonnegative(),
    inProgressLessons: z.number().int().nonnegative(),
    totalPublishedLessons: z.number().int().nonnegative(),
    totalWatchedSec: z.number().int().nonnegative().optional(),
    quizAttemptsCount: z.number().int().nonnegative().optional(),
    overdueCount: z.number().int().nonnegative().optional(),
    lastActivityAt: z.string().nullable().optional(),
  })
  .meta({ id: "ParentChildCourse" });

export const parentMeResponseSchema = z
  .object({ data: parentMeSchema })
  .meta({ id: "ParentMeResponse" });

export const parentChildCoursesResponseSchema = z
  .object({ data: z.array(parentChildCourseSchema) })
  .meta({ id: "ParentChildCoursesResponse" });

export const parentChildParamsSchema = z.object({
  studentUserId: z.string().min(1).max(128),
});

export const createParentLinkRequestBodySchema = z
  .object({
    childName: z.string().trim().min(1).max(120),
    childEmail: z.union([z.email(), z.literal("")]).optional(),
    childGrade: courseGradeSchema.optional(),
    childMedium: courseMediumSchema.optional(),
    contactPhone: z.string().trim().max(40).optional(),
    relationship: guardianRelationshipSchema,
    note: z.string().trim().max(1000).optional(),
  })
  .meta({ id: "CreateParentOwnLinkRequest" });

export const parentOwnLinkRequestSchema = z
  .object({
    id: z.string().min(1),
    childName: z.string().min(1),
    childEmail: z.string().nullable(),
    childGrade: courseGradeSchema.nullable(),
    childMedium: courseMediumSchema.nullable(),
    contactPhone: z.string().nullable(),
    relationship: guardianRelationshipSchema,
    note: z.string(),
    status: parentLinkRequestStatusSchema,
    rejectionReason: z.string().nullable(),
    studentUserId: z.string().nullable(),
    createdAt: z.iso.datetime(),
    resolvedAt: z.iso.datetime().nullable(),
  })
  .meta({ id: "ParentOwnLinkRequest" });

export const parentOwnLinkRequestResponseSchema = z
  .object({ data: parentOwnLinkRequestSchema })
  .meta({ id: "ParentOwnLinkRequestResponse" });

export const parentOwnLinkRequestsListResponseSchema = z
  .object({ data: z.array(parentOwnLinkRequestSchema) })
  .meta({ id: "ParentOwnLinkRequestsListResponse" });

export type ParentMe = z.infer<typeof parentMeSchema>;
export type ParentChild = z.infer<typeof parentChildSchema>;
export type ParentChildCourse = z.infer<typeof parentChildCourseSchema>;
export type CreateParentOwnLinkRequest = z.infer<
  typeof createParentLinkRequestBodySchema
>;
export type ParentOwnLinkRequest = z.infer<typeof parentOwnLinkRequestSchema>;
