import { z } from "zod";
import { paginationRequestSchema } from "../common/pagination";
import { courseGradeSchema, courseMediumSchema } from "../courses/schemas";
import {
  courseQuestionSchema,
  courseQuizSchema,
  dataEnvelope,
  listEnvelope,
} from "../courses/ops";

export const studentMeProfileSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    grade: courseGradeSchema,
    medium: courseMediumSchema,
    subjects: z.array(z.string()),
    avatarInitials: z.string(),
    nameLocked: z.boolean(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "StudentMeProfile" });

export const updateStudentMeRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    grade: courseGradeSchema.optional(),
    medium: courseMediumSchema.optional(),
    subjects: z.array(z.string().trim().min(1).max(64)).max(20).optional(),
    avatarInitials: z.string().trim().max(3).optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update",
  )
  .meta({ id: "UpdateStudentMeRequest" });

export const studentPlayQuestionSchema = courseQuestionSchema
  .omit({ correctIndex: true, explanation: true })
  .meta({ id: "StudentPlayQuestion" });

export const studentPlayQuizSchema = courseQuizSchema
  .extend({
    questions: z.array(studentPlayQuestionSchema),
  })
  .meta({ id: "StudentPlayQuiz" });

export const teacherDirectoryCardSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    subjects: z.array(z.string()),
    bio: z.string().nullable(),
    avatarInitials: z.string(),
    avatarUrl: z.string().nullable(),
    publishedCourseCount: z.number().int().min(1),
  })
  .meta({ id: "TeacherDirectoryCard" });

export const teacherDirectoryListQuerySchema = paginationRequestSchema.extend({
  search: z.string().trim().max(80).optional(),
});

export const teacherDirectoryIdParamsSchema = z.object({
  teacherId: z.string().min(1).max(128),
});

export const studentMeResponseSchema = dataEnvelope(
  studentMeProfileSchema,
  "StudentMeResponse",
);
export const studentPlayQuizResponseSchema = dataEnvelope(
  studentPlayQuizSchema,
  "StudentPlayQuizResponse",
);

export const studentQuizAttemptRequestSchema = z
  .object({
    courseId: z.string().min(1).max(128),
    lessonId: z.string().min(1).max(128),
    answers: z.array(z.number().int().min(0).max(7)),
  })
  .meta({ id: "StudentQuizAttemptRequest" });

export const studentQuizAttemptResultItemSchema = z
  .object({
    questionId: z.string().min(1),
    selected: z.number().int().min(-1).max(7),
    correctIndex: z.number().int().min(0).max(7),
    isCorrect: z.boolean(),
    prompt: z.string(),
    options: z.array(z.string()).min(1).max(8),
    explanation: z.string(),
  })
  .meta({ id: "StudentQuizAttemptResultItem" });

export const studentQuizAttemptResultSchema = z
  .object({
    score: z.number().int().min(0),
    total: z.number().int().min(0),
    passMark: z.number().int().min(0).max(100),
    isPassed: z.boolean(),
    attemptedAt: z.iso.datetime(),
    results: z.array(studentQuizAttemptResultItemSchema),
  })
  .meta({ id: "StudentQuizAttemptResult" });

export const studentQuizAttemptResponseSchema = dataEnvelope(
  studentQuizAttemptResultSchema,
  "StudentQuizAttemptResponse",
);
export const teacherDirectoryListResponseSchema = listEnvelope(
  teacherDirectoryCardSchema,
  "TeacherDirectoryListResponse",
);
export const teacherDirectoryResponseSchema = dataEnvelope(
  teacherDirectoryCardSchema,
  "TeacherDirectoryResponse",
);

export type StudentMeProfile = z.infer<typeof studentMeProfileSchema>;
export type UpdateStudentMeRequest = z.infer<
  typeof updateStudentMeRequestSchema
>;
export type StudentPlayQuiz = z.infer<typeof studentPlayQuizSchema>;
export type StudentQuizAttemptRequest = z.infer<
  typeof studentQuizAttemptRequestSchema
>;
export type StudentQuizAttemptResult = z.infer<
  typeof studentQuizAttemptResultSchema
>;
export type TeacherDirectoryCard = z.infer<typeof teacherDirectoryCardSchema>;
