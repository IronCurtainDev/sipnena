import { z } from "zod";
import { paginationRequestSchema } from "../common/pagination";
import {
  AIYO_QUIZ_STATUSES,
  AIYO_SUBJECTS,
  aiyoAvatarSchema,
  aiyoGradeSchema,
  aiyoLearnerGroupSchema,
  aiyoQuestionInputSchema,
} from "./schemas";

export const aiyoQuizIdParamsSchema = z
  .object({ id: z.string().min(1).max(64) })
  .meta({ id: "AiyoQuizIdParams" });

export const aiyoSessionIdParamsSchema = z
  .object({ id: z.string().min(1).max(64) })
  .meta({ id: "AiyoSessionIdParams" });

export const aiyoJoinCodeParamsSchema = z
  .object({
    joinCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{6}$/),
  })
  .meta({ id: "AiyoJoinCodeParams" });

export const aiyoQuizListQuerySchema = paginationRequestSchema
  .extend({
    grade: aiyoGradeSchema.optional(),
    learnerGroup: aiyoLearnerGroupSchema.optional(),
    subject: z.enum(AIYO_SUBJECTS).optional(),
  })
  .meta({ id: "AiyoQuizListQuery" });

export const createAiyoQuizRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    grade: aiyoGradeSchema,
    learnerGroup: aiyoLearnerGroupSchema.default("school"),
    subject: z.enum(AIYO_SUBJECTS),
    status: z.enum(AIYO_QUIZ_STATUSES).default("draft"),
    questions: z.array(aiyoQuestionInputSchema).min(1).max(40),
  })
  .meta({ id: "CreateAiyoQuizRequest" });

export const updateAiyoQuizRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    grade: aiyoGradeSchema.optional(),
    learnerGroup: aiyoLearnerGroupSchema.optional(),
    subject: z.enum(AIYO_SUBJECTS).optional(),
    status: z.enum(AIYO_QUIZ_STATUSES).optional(),
    questions: z.array(aiyoQuestionInputSchema).min(1).max(40).optional(),
  })
  .meta({ id: "UpdateAiyoQuizRequest" });

export const createAiyoSessionRequestSchema = z
  .object({
    quizId: z.string().min(1).max(64),
  })
  .meta({ id: "CreateAiyoSessionRequest" });

export const joinAiyoQuizRequestSchema = z
  .object({
    joinCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{6}$/),
    displayName: z
      .string()
      .trim()
      .min(1)
      .max(24)
      .refine(
        (value) => {
          for (let index = 0; index < value.length; index += 1) {
            const code = value.charCodeAt(index);
            if (code <= 31 || code === 127) return false;
          }
          return true;
        },
        { message: "Enter a display name" },
      )
      .optional(),
    avatar: aiyoAvatarSchema.optional(),
  })
  .meta({ id: "JoinAiyoQuizRequest" });

export type CreateAiyoQuizRequest = z.infer<typeof createAiyoQuizRequestSchema>;
export type UpdateAiyoQuizRequest = z.infer<typeof updateAiyoQuizRequestSchema>;
export type CreateAiyoSessionRequest = z.infer<
  typeof createAiyoSessionRequestSchema
>;
export type JoinAiyoQuizRequest = z.infer<typeof joinAiyoQuizRequestSchema>;
