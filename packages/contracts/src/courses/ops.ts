import { z } from "zod";
import {
  paginationMetaSchema,
  paginationRequestSchema,
} from "../common/pagination";
import {
  COURSE_ACCESS_STATUSES,
  COURSE_ENROLLMENT_SOURCES,
  courseGradeSchema,
  courseMediumSchema,
  coursePublishStatusSchema,
} from "./schemas";

export const courseEnrollmentSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    studentUserId: z.string().min(1),
    classId: z.string().nullable(),
    source: z.enum(COURSE_ENROLLMENT_SOURCES),
    enrolledAt: z.iso.datetime(),
  })
  .meta({ id: "CourseEnrollment" });

export const courseAccessRequestSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    studentUserId: z.string().min(1),
    studentName: z.string().min(1),
    status: z.enum(COURSE_ACCESS_STATUSES),
    requestedAt: z.iso.datetime(),
    decidedAt: z.string().nullable(),
  })
  .meta({ id: "CourseAccessRequest" });

export const grantEnrollmentRequestSchema = z
  .object({
    studentUserId: z.string().trim().min(1).max(128).optional(),
    email: z.email("Valid email is required").max(255).optional(),
  })
  .refine(
    (value) => {
      const hasId = Boolean(value.studentUserId);
      const hasEmail = Boolean(value.email);
      return hasId !== hasEmail;
    },
    { message: "Provide either studentUserId or email" },
  )
  .meta({ id: "GrantCourseEnrollmentRequest" });

export const createAccessRequestSchema = z
  .object({ courseId: z.string().min(1).max(128) })
  .meta({ id: "CreateCourseAccessRequest" });

export const decideAccessRequestSchema = z
  .object({ decision: z.enum(["approved", "rejected"]) })
  .meta({ id: "DecideCourseAccessRequest" });

export const courseClassSchema = z
  .object({
    id: z.string().min(1),
    ownerUserId: z.string().min(1),
    name: z.string().min(1),
    grade: courseGradeSchema,
    medium: courseMediumSchema,
    year: z.number().int(),
    inviteCode: z.string().nullable(),
    studentUserIds: z.array(z.string()),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "CourseClass" });

export const createClassRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    grade: courseGradeSchema,
    medium: courseMediumSchema,
    year: z.number().int().min(2000).max(2100),
    inviteCode: z.string().trim().max(40).optional(),
  })
  .meta({ id: "CreateCourseClassRequest" });

export const addClassMemberRequestSchema = z
  .object({ studentUserId: z.string().min(1).max(128) })
  .meta({ id: "AddCourseClassMemberRequest" });

export const assignCourseToClassesRequestSchema = z
  .object({
    classIds: z.array(z.string().min(1).max(128)).min(1).max(50),
    startAt: z.string().trim().max(40).optional(),
    dueAt: z.string().trim().max(40).optional(),
  })
  .meta({ id: "AssignCourseToClassesRequest" });

export const courseQuizSchema = z
  .object({
    id: z.string().min(1),
    ownerUserId: z.string().min(1),
    courseId: z.string().nullable(),
    unitId: z.string().nullable(),
    title: z.string().min(1),
    subject: z.string().nullable(),
    grade: courseGradeSchema.nullable(),
    questionIds: z.array(z.string()),
    passMark: z.number().int(),
    timeLimitMin: z.number().int().nullable(),
    retriesAllowed: z.union([z.number().int(), z.literal("unlimited")]),
    dueAt: z.string().nullable(),
    status: coursePublishStatusSchema,
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "CourseQuiz" });

export const courseQuestionSchema = z
  .object({
    id: z.string().min(1),
    ownerUserId: z.string().min(1),
    quizId: z.string().nullable(),
    prompt: z.string().min(1),
    options: z.array(z.string()).min(2).max(8),
    correctIndex: z.number().int().min(0),
    explanation: z.string(),
    subject: z.string().min(1),
    grade: courseGradeSchema,
    nieUnitId: z.string().nullable(),
    source: z.string().nullable(),
    sourceRef: z.string().nullable(),
    difficulty: z.number().int().nullable(),
    imageUrl: z.string().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "CourseQuestion" });

export const saveQuizRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    courseId: z.string().min(1).max(128).nullable().optional(),
    unitId: z.string().min(1).max(128).nullable().optional(),
    subject: z.string().trim().max(80).nullable().optional(),
    grade: courseGradeSchema.nullable().optional(),
    passMark: z.number().int().min(0).max(100).default(50),
    timeLimitMin: z.number().int().min(1).nullable().optional(),
    retriesAllowed: z
      .union([z.number().int().min(0), z.literal("unlimited")])
      .default("unlimited"),
    dueAt: z.string().trim().max(40).nullable().optional(),
    status: coursePublishStatusSchema.default("draft"),
    questions: z
      .array(
        z.object({
          id: z.string().min(1).max(128).optional(),
          prompt: z.string().trim().min(1).max(2000),
          options: z.array(z.string().trim().min(1).max(500)).min(2).max(8),
          correctIndex: z.number().int().min(0),
          explanation: z.string().trim().max(2000).default(""),
          subject: z.string().trim().min(1).max(80),
          grade: courseGradeSchema,
          nieUnitId: z.string().trim().max(80).nullable().optional(),
          source: z.string().trim().max(40).nullable().optional(),
          sourceRef: z.string().trim().max(120).nullable().optional(),
          difficulty: z.number().int().min(1).max(3).nullable().optional(),
          imageUrl: z.string().trim().max(300_000).nullable().optional(),
        }),
      )
      .min(1)
      .max(100),
  })
  .meta({ id: "SaveCourseQuizRequest" });

export const listEnvelope = <T extends z.ZodType>(item: T, id: string) =>
  z.object({ data: z.array(item), meta: paginationMetaSchema }).meta({ id });

export const dataEnvelope = <T extends z.ZodType>(item: T, id: string) =>
  z.object({ data: item }).meta({ id });

export const studentEnrollmentItemSchema = courseEnrollmentSchema
  .extend({
    course: z
      .object({
        id: z.string().min(1),
        title: z.string().min(1),
        subject: z.string().min(1),
        grade: courseGradeSchema,
        medium: courseMediumSchema,
        status: coursePublishStatusSchema,
        isFree: z.boolean(),
        teacherName: z.string().nullable(),
        coverImageUrl: z.string().nullable(),
        hoursLabel: z.string().nullable(),
      })
      .meta({ id: "StudentEnrollmentCourseSummary" }),
  })
  .meta({ id: "StudentEnrollmentItem" });

export const enrollmentsListResponseSchema = listEnvelope(
  courseEnrollmentSchema,
  "CourseEnrollmentsListResponse",
);

export const studentEnrollmentsListResponseSchema = listEnvelope(
  studentEnrollmentItemSchema,
  "StudentEnrollmentsListResponse",
);
export const accessRequestsListResponseSchema = listEnvelope(
  courseAccessRequestSchema,
  "CourseAccessRequestsListResponse",
);
export const classesListResponseSchema = listEnvelope(
  courseClassSchema,
  "CourseClassesListResponse",
);
export const quizzesListResponseSchema = listEnvelope(
  courseQuizSchema,
  "CourseQuizzesListResponse",
);
export const enrollmentResponseSchema = dataEnvelope(
  courseEnrollmentSchema,
  "CourseEnrollmentResponse",
);
export const accessRequestResponseSchema = dataEnvelope(
  courseAccessRequestSchema,
  "CourseAccessRequestResponse",
);
export const classResponseSchema = dataEnvelope(
  courseClassSchema,
  "CourseClassResponse",
);
export const quizResponseSchema = dataEnvelope(
  courseQuizSchema,
  "CourseQuizResponse",
);

export const opsListQuerySchema = paginationRequestSchema;

export type CourseEnrollment = z.infer<typeof courseEnrollmentSchema>;
export type StudentEnrollmentItem = z.infer<typeof studentEnrollmentItemSchema>;
export type CourseAccessRequest = z.infer<typeof courseAccessRequestSchema>;
export type CourseClass = z.infer<typeof courseClassSchema>;
export type CourseQuiz = z.infer<typeof courseQuizSchema>;
export type CourseQuestion = z.infer<typeof courseQuestionSchema>;
export type GrantCourseEnrollmentRequest = z.infer<
  typeof grantEnrollmentRequestSchema
>;
export type CreateCourseAccessRequestBody = z.infer<
  typeof createAccessRequestSchema
>;
export type DecideCourseAccessRequest = z.infer<
  typeof decideAccessRequestSchema
>;
export type CreateCourseClassRequest = z.infer<typeof createClassRequestSchema>;
export type AddCourseClassMemberRequest = z.infer<
  typeof addClassMemberRequestSchema
>;
export type AssignCourseToClassesRequest = z.infer<
  typeof assignCourseToClassesRequestSchema
>;
export type SaveCourseQuizRequest = z.infer<typeof saveQuizRequestSchema>;
