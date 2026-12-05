import { z } from "zod";
import {
  paginationMetaSchema,
  paginationRequestSchema,
} from "../common/pagination";

export const COURSE_GRADES = [6, 7, 8, 9, 10, 11] as const;
export const COURSE_MEDIUMS = ["si", "ta", "en"] as const;
export const COURSE_PUBLISH_STATUSES = [
  "draft",
  "scheduled",
  "published",
] as const;
export const COURSE_VISIBILITIES = ["public", "assigned"] as const;
export const COURSE_AUDIENCES = ["student", "adult"] as const;
export const COURSE_LESSON_KINDS = [
  "video",
  "reading",
  "pdf",
  "quiz",
  "lab",
  "live",
  "assignment",
] as const;
export const COURSE_ENROLLMENT_SOURCES = [
  "class-assignment",
  "teacher-grant",
  "purchase",
  "free",
] as const;
export const COURSE_ACCESS_STATUSES = [
  "pending",
  "approved",
  "rejected",
] as const;
export const COURSE_PROGRESS_STATUSES = [
  "not-started",
  "in-progress",
  "completed",
] as const;

export const courseGradeSchema = z
  .union([
    z.literal(6),
    z.literal(7),
    z.literal(8),
    z.literal(9),
    z.literal(10),
    z.literal(11),
  ])
  .meta({ id: "CourseGrade" });

export const courseMediumSchema = z
  .enum(COURSE_MEDIUMS)
  .meta({ id: "CourseMedium" });

export const coursePublishStatusSchema = z
  .enum(COURSE_PUBLISH_STATUSES)
  .meta({ id: "CoursePublishStatus" });

export const courseVisibilitySchema = z
  .enum(COURSE_VISIBILITIES)
  .meta({ id: "CourseVisibility" });

export const courseAudienceSchema = z
  .enum(COURSE_AUDIENCES)
  .meta({ id: "CourseAudience" });

export const courseLessonKindSchema = z
  .enum(COURSE_LESSON_KINDS)
  .meta({ id: "CourseLessonKind" });

export const courseItemSchema = z
  .record(z.string(), z.unknown())
  .meta({ id: "CourseLessonItem" });

export const courseSchema = z
  .object({
    id: z.string().min(1),
    ownerUserId: z.string().min(1),
    title: z.string().min(1),
    subject: z.string().min(1),
    grade: courseGradeSchema,
    medium: courseMediumSchema,
    term: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    description: z.string(),
    isFree: z.boolean(),
    priceLkr: z.number().int().nullable(),
    status: coursePublishStatusSchema,
    visibility: courseVisibilitySchema,
    audience: courseAudienceSchema,
    releaseAt: z.string().nullable(),
    teacherName: z.string().nullable(),
    coverImageUrl: z.string().nullable(),
    syllabusRef: z.string().nullable(),
    hoursLabel: z.string().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "Course" });

export const courseUnitSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    title: z.string().min(1),
    order: z.number().int().min(0),
    status: coursePublishStatusSchema,
    releaseAt: z.string().nullable(),
    nieUnitId: z.string().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "CourseUnit" });

export const courseLessonSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    unitId: z.string().min(1),
    title: z.string().min(1),
    kind: courseLessonKindSchema,
    order: z.number().int().min(0),
    status: coursePublishStatusSchema,
    durationMin: z.number().int().nullable(),
    releaseAt: z.string().nullable(),
    dueAt: z.string().nullable(),
    isFreePreview: z.boolean(),
    items: z.array(courseItemSchema),
    quizId: z.string().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "CourseLesson" });

export const courseDetailSchema = courseSchema
  .extend({
    units: z.array(courseUnitSchema),
    lessons: z.array(courseLessonSchema),
  })
  .meta({ id: "CourseDetail" });

export const courseListQuerySchema = paginationRequestSchema.extend({
  search: z.string().trim().max(120).optional(),
  status: z
    .enum(["all", ...COURSE_PUBLISH_STATUSES])
    .default("all")
    .optional(),
});

export const courseCatalogQuerySchema = paginationRequestSchema.extend({
  search: z.string().trim().max(120).optional(),
  grade: courseGradeSchema.optional(),
  medium: courseMediumSchema.optional(),
  subject: z.string().trim().max(80).optional(),
});

export const courseListResponseSchema = z
  .object({
    data: z.array(courseSchema),
    meta: paginationMetaSchema,
  })
  .meta({ id: "CourseListResponse" });

export const courseCatalogItemSchema = courseSchema
  .extend({
    enrolled: z.boolean(),
    accessRequestStatus: z.enum(COURSE_ACCESS_STATUSES).nullable(),
  })
  .meta({ id: "CourseCatalogItem" });

export const courseCatalogListResponseSchema = z
  .object({
    data: z.array(courseCatalogItemSchema),
    meta: paginationMetaSchema,
  })
  .meta({ id: "CourseCatalogListResponse" });

export const courseResponseSchema = z
  .object({ data: courseDetailSchema })
  .meta({ id: "CourseResponse" });

export const courseIdParamsSchema = z.object({
  id: z.string().min(1).max(128),
});

export const courseUnitParamsSchema = z.object({
  id: z.string().min(1).max(128),
  unitId: z.string().min(1).max(128),
});

export const courseLessonParamsSchema = z.object({
  id: z.string().min(1).max(128),
  lessonId: z.string().min(1).max(128),
});

export type Course = z.infer<typeof courseSchema>;
export type CourseUnit = z.infer<typeof courseUnitSchema>;
export type CourseLesson = z.infer<typeof courseLessonSchema>;
export type CourseDetail = z.infer<typeof courseDetailSchema>;
export type CourseCatalogItem = z.infer<typeof courseCatalogItemSchema>;
