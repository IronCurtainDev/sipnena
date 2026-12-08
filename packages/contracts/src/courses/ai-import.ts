import { z } from "zod";
import { dataEnvelope } from "./ops";
import { courseGradeSchema, courseLessonKindSchema } from "./schemas";

export const DAY_PACK_ROLES = [
  "notes",
  "handout",
  "homework",
  "marking_scheme",
] as const;

export const dayPackRoleSchema = z.enum(DAY_PACK_ROLES);

export const importDayPackDocumentSchema = z
  .object({
    role: dayPackRoleSchema,
    fileName: z.string().trim().min(1).max(260),
    text: z.string().trim().min(1).max(15_000),
  })
  .meta({ id: "ImportDayPackDocument" });

export const importDayPackRequestSchema = z
  .object({
    dayNumber: z.number().int().min(1).max(40),
    documents: z
      .array(importDayPackDocumentSchema)
      .min(1)
      .max(4)
      .superRefine((docs, ctx) => {
        const roles = docs.map((d) => d.role);
        if (new Set(roles).size !== roles.length) {
          ctx.addIssue({
            code: "custom",
            message: "Each document role may appear only once",
          });
        }
        if (!roles.includes("notes") && !roles.includes("handout")) {
          ctx.addIssue({
            code: "custom",
            message: "Provide at least notes or handout text",
          });
        }
      }),
  })
  .meta({ id: "ImportDayPackRequest" });

export const importDayPackResultSchema = z
  .object({
    unitId: z.string().min(1),
    lessonIds: z.array(z.string().min(1)).min(1).max(8),
    quizId: z.string().min(1).nullable(),
  })
  .meta({ id: "ImportDayPackResult" });

export const importDayPackResponseSchema = dataEnvelope(
  importDayPackResultSchema,
  "ImportDayPackResponse",
);

/** Structured draft expected from Workers AI (internal validation). */
export const aiDayPackDraftQuestionSchema = z.object({
  prompt: z.string().trim().min(1).max(2000),
  options: z.array(z.string().trim().min(1).max(500)).min(2).max(8),
  correctIndex: z.number().int().min(0),
  explanation: z.string().trim().max(2000).default(""),
  difficulty: z.number().int().min(1).max(3).optional(),
});

export const aiDayPackDraftLessonSchema = z.object({
  role: dayPackRoleSchema,
  title: z.string().trim().min(1).max(200),
  kind: courseLessonKindSchema,
  body: z.string().trim().min(1).max(20_000),
});

export const aiDayPackDraftSchema = z
  .object({
    unitTitle: z.string().trim().min(1).max(200),
    lessons: z.array(aiDayPackDraftLessonSchema).min(1).max(4),
    quiz: z
      .object({
        title: z.string().trim().min(1).max(200),
        passMark: z.number().int().min(0).max(100).default(50),
        questions: z.array(aiDayPackDraftQuestionSchema).min(1).max(20),
      })
      .nullable()
      .optional(),
    grade: courseGradeSchema.optional(),
    subject: z.string().trim().max(80).optional(),
  })
  .meta({ id: "AiDayPackDraft" });

export type DayPackRole = z.infer<typeof dayPackRoleSchema>;
export type ImportDayPackRequest = z.infer<typeof importDayPackRequestSchema>;
export type ImportDayPackResult = z.infer<typeof importDayPackResultSchema>;
export type AiDayPackDraft = z.infer<typeof aiDayPackDraftSchema>;
