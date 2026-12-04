import { z } from "zod";

export const AIYO_GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
export const AIYO_LEARNER_GROUPS = ["school", "adult"] as const;
export const AIYO_QUIZ_STATUSES = ["draft", "ready"] as const;
export const AIYO_QUESTION_KINDS = ["mcq", "word_cloud"] as const;
export const AIYO_SESSION_STATUSES = ["lobby", "live", "ended"] as const;
export const AIYO_LIVE_PHASES = [
  "lobby",
  "question",
  "results",
  "leaderboard",
] as const;
export const AIYO_AVATARS = [
  "🦊",
  "🐼",
  "🦁",
  "🐸",
  "🦉",
  "🐯",
  "🦄",
  "🐶",
] as const;

export const aiyoAvatarSchema = z.enum(AIYO_AVATARS).meta({ id: "AiyoAvatar" });

export const AIYO_SUBJECTS = [
  "Sinhala",
  "Tamil",
  "Science",
  "Mathematics",
  "English",
  "History",
  "Geography",
  "Civic Education",
  "Health and Physical Education",
  "Aesthetics",
  "Art",
  "Music",
  "Dance",
  "Drama",
  "ICT",
  "Agriculture",
  "Design and Technology",
  "Buddhism",
  "Hinduism",
  "Christianity",
  "Islam",
  "Physics",
  "Chemistry",
  "Biology",
  "Accounting",
  "Business Studies",
  "Economics",
  "General English",
  "Digital Skills",
  "Career Skills",
  "Life Skills",
  "General Knowledge",
  "Other",
] as const;

const aiyoGradeLiteralSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
  z.literal(7),
  z.literal(8),
  z.literal(9),
  z.literal(10),
  z.literal(11),
  z.literal(12),
  z.literal(13),
]);

export const aiyoGradeSchema = z.coerce
  .number()
  .pipe(aiyoGradeLiteralSchema)
  .meta({ id: "AiyoGrade" });

export const aiyoLearnerGroupSchema = z
  .enum(AIYO_LEARNER_GROUPS)
  .meta({ id: "AiyoLearnerGroup" });

export const aiyoQuestionInputSchema = z
  .object({
    kind: z.enum(AIYO_QUESTION_KINDS).default("mcq"),
    prompt: z.string().trim().min(1).max(500),
    options: z.array(z.string().trim().min(1).max(200)).max(4).optional(),
    correctIndex: z.number().int().min(0).max(3).optional(),
    explanation: z.string().trim().max(1000).optional(),
    timeLimitSeconds: z.number().int().min(5).max(180).default(30),
    maxPoints: z.number().int().min(1).max(1000).default(100),
    minPoints: z.number().int().min(0).max(1000).default(50),
    fasterAnswers: z.boolean().default(true),
  })
  .superRefine((value, ctx) => {
    if (value.minPoints > value.maxPoints) {
      ctx.addIssue({
        code: "custom",
        message: "Minimum points cannot exceed maximum points",
        path: ["minPoints"],
      });
    }
    if (value.kind === "word_cloud") return;
    const options = value.options ?? [];
    if (options.length < 2) {
      ctx.addIssue({
        code: "custom",
        message: "Add at least two options",
        path: ["options"],
      });
    }
    if (
      value.correctIndex === undefined ||
      value.correctIndex >= options.length
    ) {
      ctx.addIssue({
        code: "custom",
        message: "correctIndex must point at an option",
        path: ["correctIndex"],
      });
    }
  })
  .meta({ id: "AiyoQuestionInput" });

export const aiyoQuestionSchema = z
  .object({
    id: z.string().min(1),
    sortOrder: z.number().int().min(0),
    kind: z.enum(AIYO_QUESTION_KINDS),
    prompt: z.string().min(1).max(500),
    options: z.array(z.string().min(1).max(200)).max(4),
    correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().max(1000).optional(),
    timeLimitSeconds: z.number().int().min(5).max(180),
    maxPoints: z.number().int().min(1).max(1000),
    minPoints: z.number().int().min(0).max(1000),
    fasterAnswers: z.boolean(),
  })
  .meta({ id: "AiyoQuestion" });

export const aiyoLiveSummarySchema = z
  .object({
    sessionId: z.string().min(1),
    status: z.enum(["lobby", "live"]),
    phase: z.enum(AIYO_LIVE_PHASES),
    playerCount: z.number().int().min(0),
    questionIndex: z.number().int().min(-1),
    questionTotal: z.number().int().min(0),
  })
  .meta({ id: "AiyoLiveSummary" });

export const aiyoQuizSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1).max(200),
    grade: aiyoGradeSchema,
    learnerGroup: aiyoLearnerGroupSchema.default("school"),
    subject: z.enum(AIYO_SUBJECTS),
    status: z.enum(AIYO_QUIZ_STATUSES),
    joinCode: z.string().length(6),
    questionCount: z.number().int().min(0),
    liveSession: aiyoLiveSummarySchema.nullable().optional(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "AiyoQuiz" });

export const aiyoQuizDetailSchema = aiyoQuizSchema
  .extend({
    questions: z.array(aiyoQuestionSchema),
  })
  .meta({ id: "AiyoQuizDetail" });

export const aiyoLiveSessionSchema = z
  .object({
    id: z.string().min(1),
    quizId: z.string().min(1),
    quizTitle: z.string().min(1),
    joinCode: z.string().length(6),
    status: z.enum(AIYO_SESSION_STATUSES),
    startedAt: z.iso.datetime().nullable(),
    endedAt: z.iso.datetime().nullable(),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "AiyoLiveSession" });

export const aiyoLiveResultSchema = z
  .object({
    userId: z.string().min(1),
    displayName: z.string().min(1).max(100),
    score: z.number().int().min(0),
    correctCount: z.number().int().min(0),
    answerMsTotal: z.number().int().min(0),
    rank: z.number().int().min(1),
  })
  .meta({ id: "AiyoLiveResult" });

export const aiyoSessionSummarySchema = z
  .object({
    id: z.string().min(1),
    startedAt: z.iso.datetime().nullable(),
    endedAt: z.iso.datetime().nullable(),
    playerCount: z.number().int().min(0),
  })
  .meta({ id: "AiyoSessionSummary" });

export const aiyoReportWordSchema = z
  .object({
    text: z.string().min(1),
    count: z.number().int().min(1),
  })
  .meta({ id: "AiyoReportWord" });

export const aiyoReportQuestionSchema = z
  .object({
    index: z.number().int().min(0),
    kind: z.enum(AIYO_QUESTION_KINDS),
    prompt: z.string().min(1),
    options: z.array(z.string()),
    correctIndex: z.number().int().min(0),
    explanation: z.string().optional(),
    answered: z.number().int().min(0),
    players: z.number().int().min(0),
    counts: z.array(z.number().int().min(0)),
    words: z.array(aiyoReportWordSchema),
  })
  .meta({ id: "AiyoReportQuestion" });

export const aiyoSessionReportSchema = z
  .object({
    session: aiyoLiveSessionSchema,
    questions: z.array(aiyoReportQuestionSchema),
    results: z.array(aiyoLiveResultSchema),
  })
  .meta({ id: "AiyoSessionReport" });

export type AiyoAvatar = z.infer<typeof aiyoAvatarSchema>;
export type AiyoGrade = z.infer<typeof aiyoGradeSchema>;
export type AiyoLearnerGroup = z.infer<typeof aiyoLearnerGroupSchema>;
export type AiyoQuestionInput = z.infer<typeof aiyoQuestionInputSchema>;
export type AiyoQuestion = z.infer<typeof aiyoQuestionSchema>;
export type AiyoQuiz = z.infer<typeof aiyoQuizSchema>;
export type AiyoQuizDetail = z.infer<typeof aiyoQuizDetailSchema>;
export type AiyoLiveSession = z.infer<typeof aiyoLiveSessionSchema>;
export type AiyoLiveSummary = z.infer<typeof aiyoLiveSummarySchema>;
export type AiyoLiveResult = z.infer<typeof aiyoLiveResultSchema>;
export type AiyoSessionSummary = z.infer<typeof aiyoSessionSummarySchema>;
export type AiyoReportQuestion = z.infer<typeof aiyoReportQuestionSchema>;
export type AiyoSessionReport = z.infer<typeof aiyoSessionReportSchema>;
