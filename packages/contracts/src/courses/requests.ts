import { z } from "zod";
import {
  courseAudienceSchema,
  courseGradeSchema,
  courseItemSchema,
  courseLessonKindSchema,
  courseMediumSchema,
  coursePublishStatusSchema,
  courseVisibilitySchema,
} from "./schemas";

export const createCourseRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    subject: z.string().trim().min(1).max(80),
    grade: courseGradeSchema,
    medium: courseMediumSchema,
    term: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
    description: z.string().trim().max(5000).default(""),
    isFree: z.boolean().default(true),
    priceLkr: z.number().int().min(0).nullable().optional(),
    visibility: courseVisibilitySchema.default("public"),
    audience: courseAudienceSchema.default("student"),
    coverImageUrl: z.string().trim().max(300_000).nullable().optional(),
    syllabusRef: z.string().trim().max(200).nullable().optional(),
    hoursLabel: z.string().trim().max(40).nullable().optional(),
    initialUnitTitles: z
      .array(z.string().trim().min(1).max(200))
      .max(40)
      .optional(),
  })
  .meta({ id: "CreateCourseRequest" });

export const updateCourseRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    subject: z.string().trim().min(1).max(80).optional(),
    grade: courseGradeSchema.optional(),
    medium: courseMediumSchema.optional(),
    term: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    description: z.string().trim().max(5000).optional(),
    isFree: z.boolean().optional(),
    priceLkr: z.number().int().min(0).nullable().optional(),
    status: coursePublishStatusSchema.optional(),
    visibility: courseVisibilitySchema.optional(),
    audience: courseAudienceSchema.optional(),
    releaseAt: z.string().trim().max(40).nullable().optional(),
    coverImageUrl: z.string().trim().max(300_000).nullable().optional(),
    syllabusRef: z.string().trim().max(200).nullable().optional(),
    hoursLabel: z.string().trim().max(40).nullable().optional(),
    teacherName: z.string().trim().max(120).nullable().optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update",
  )
  .meta({ id: "UpdateCourseRequest" });

export const createUnitRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    nieUnitId: z.string().trim().max(80).nullable().optional(),
  })
  .meta({ id: "CreateCourseUnitRequest" });

export const updateUnitRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    status: coursePublishStatusSchema.optional(),
    releaseAt: z.string().trim().max(40).nullable().optional(),
    nieUnitId: z.string().trim().max(80).nullable().optional(),
    order: z.number().int().min(0).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update",
  )
  .meta({ id: "UpdateCourseUnitRequest" });

export const reorderUnitsRequestSchema = z
  .object({
    unitIds: z.array(z.string().min(1).max(128)).min(1).max(100),
  })
  .meta({ id: "ReorderCourseUnitsRequest" });

export const createLessonRequestSchema = z
  .object({
    unitId: z.string().min(1).max(128),
    title: z.string().trim().min(1).max(200),
    kind: courseLessonKindSchema.default("reading"),
    durationMin: z.number().int().min(0).nullable().optional(),
    isFreePreview: z.boolean().optional(),
    items: z.array(courseItemSchema).max(100).optional(),
    quizId: z.string().min(1).max(128).nullable().optional(),
    dueAt: z.string().trim().max(40).nullable().optional(),
  })
  .meta({ id: "CreateCourseLessonRequest" });

export const updateLessonRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    kind: courseLessonKindSchema.optional(),
    status: coursePublishStatusSchema.optional(),
    durationMin: z.number().int().min(0).nullable().optional(),
    releaseAt: z.string().trim().max(40).nullable().optional(),
    dueAt: z.string().trim().max(40).nullable().optional(),
    isFreePreview: z.boolean().optional(),
    items: z.array(courseItemSchema).max(100).optional(),
    quizId: z.string().min(1).max(128).nullable().optional(),
    unitId: z.string().min(1).max(128).optional(),
    order: z.number().int().min(0).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update",
  )
  .meta({ id: "UpdateCourseLessonRequest" });

export const duplicateCourseRequestSchema = z
  .object({
    medium: courseMediumSchema.optional(),
  })
  .meta({ id: "DuplicateCourseRequest" });

export type CreateCourseRequest = z.infer<typeof createCourseRequestSchema>;
export type UpdateCourseRequest = z.infer<typeof updateCourseRequestSchema>;
export type CreateCourseUnitRequest = z.infer<typeof createUnitRequestSchema>;
export type UpdateCourseUnitRequest = z.infer<typeof updateUnitRequestSchema>;
export type ReorderCourseUnitsRequest = z.infer<
  typeof reorderUnitsRequestSchema
>;
export type CreateCourseLessonRequest = z.infer<
  typeof createLessonRequestSchema
>;
export type UpdateCourseLessonRequest = z.infer<
  typeof updateLessonRequestSchema
>;
export type DuplicateCourseRequest = z.infer<
  typeof duplicateCourseRequestSchema
>;
