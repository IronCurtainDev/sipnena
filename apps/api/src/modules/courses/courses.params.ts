import { z } from "@hono/zod-openapi";

export const courseEnrollmentParamsSchema = z.object({
  id: z.string().min(1).max(128),
  enrollmentId: z.string().min(1).max(128),
});

export const courseClassIdParamsSchema = z.object({
  classId: z.string().min(1).max(128),
});

export const courseClassMemberParamsSchema = z.object({
  classId: z.string().min(1).max(128),
  studentUserId: z.string().min(1).max(128),
});

export const courseAccessRequestIdParamsSchema = z.object({
  requestId: z.string().min(1).max(128),
});

export const courseQuizIdParamsSchema = z.object({
  quizId: z.string().min(1).max(128),
});

export const courseSubmissionParamsSchema = z.object({
  id: z.string().min(1).max(128),
  submissionId: z.string().min(1).max(128),
});

export const courseStudentParamsSchema = z.object({
  id: z.string().min(1).max(128),
  studentUserId: z.string().min(1).max(128),
});

export const courseLiveSessionIdParamsSchema = z.object({
  sessionId: z.string().min(1).max(128),
});

export const courseDoubtIdParamsSchema = z.object({
  id: z.string().min(1).max(128),
  doubtId: z.string().min(1).max(128),
});

export const courseDoubtUpvoteParamsSchema = z.object({
  doubtId: z.string().min(1).max(128),
});
