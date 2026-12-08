import { z } from "zod";
import { paginationRequestSchema } from "../common/pagination";
import { COURSE_PROGRESS_STATUSES } from "./schemas";
import { dataEnvelope, listEnvelope } from "./ops";
import { watchRangesSchema } from "./watch-ranges";

export const studentProgressListQuerySchema = paginationRequestSchema.extend({
  courseId: z.string().min(1).max(128).optional(),
});

export const courseProgressSchema = z
  .object({
    id: z.string().min(1),
    studentUserId: z.string().min(1),
    courseId: z.string().min(1),
    lessonId: z.string().min(1),
    status: z.enum(COURSE_PROGRESS_STATUSES),
    watchedSec: z.number().int().nullable(),
    lastPositionSec: z.number().int().nullable(),
    videoDurationSec: z.number().int().nullable(),
    watchedRanges: watchRangesSchema,
    watchedPercent: z.number().int().min(0).max(100),
    viewCount: z.number().int().nonnegative(),
    firstStartedAt: z.string().nullable(),
    completedAt: z.string().nullable(),
    studentNotes: z.string().nullable(),
    quizAttempts: z.array(z.record(z.string(), z.unknown())),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "CourseProgress" });

export const upsertProgressRequestSchema = z
  .object({
    courseId: z.string().min(1).max(128),
    lessonId: z.string().min(1).max(128),
    status: z.enum(COURSE_PROGRESS_STATUSES),
    watchedSec: z.number().int().min(0).optional(),
    lastPositionSec: z.number().int().min(0).optional(),
    watchedDeltaSec: z.number().int().min(0).max(3600).optional(),
    durationSec: z.number().int().min(1).max(86_400).optional(),
    watchedRanges: watchRangesSchema.optional(),
    markOpened: z.boolean().optional(),
    allowStatusReset: z.boolean().optional(),
    studentNotes: z.string().max(10_000).nullable().optional(),
    quizAttempt: z.record(z.string(), z.unknown()).optional(),
  })
  .meta({ id: "UpsertCourseProgressRequest" });

export const courseSubmissionSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    lessonId: z.string().min(1),
    studentUserId: z.string().min(1),
    studentName: z.string().min(1),
    text: z.string(),
    fileId: z.string().nullable(),
    photoLabel: z.string().nullable(),
    submittedAt: z.iso.datetime(),
    score: z.number().int().nullable(),
    maxScore: z.number().int(),
    teacherComment: z.string().nullable(),
    gradedAt: z.string().nullable(),
  })
  .meta({ id: "CourseAssignmentSubmission" });

export const submitAssignmentRequestSchema = z
  .object({
    courseId: z.string().min(1).max(128),
    lessonId: z.string().min(1).max(128),
    text: z.string().trim().max(20_000).default(""),
    fileId: z.string().min(1).max(128).nullable().optional(),
    photoLabel: z.string().trim().max(120).nullable().optional(),
    maxScore: z.number().int().min(1).max(1000).default(100),
  })
  .meta({ id: "SubmitCourseAssignmentRequest" });

export const gradeSubmissionRequestSchema = z
  .object({
    score: z.number().int().min(0).max(1000),
    teacherComment: z.string().trim().max(2000).optional(),
  })
  .meta({ id: "GradeCourseSubmissionRequest" });

export const courseAnnouncementSchema = z
  .object({
    id: z.string().min(1),
    ownerUserId: z.string().min(1),
    classId: z.string().nullable(),
    courseId: z.string().nullable(),
    message: z.string().min(1),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "CourseAnnouncement" });

export const createAnnouncementRequestSchema = z
  .object({
    message: z.string().trim().min(1).max(4000),
    courseId: z.string().min(1).max(128).optional(),
    classId: z.string().min(1).max(128).optional(),
  })
  .meta({ id: "CreateCourseAnnouncementRequest" });

export const courseLiveSessionSchema = z
  .object({
    id: z.string().min(1),
    ownerUserId: z.string().min(1),
    courseId: z.string().nullable(),
    title: z.string().min(1),
    startsAt: z.iso.datetime(),
    endsAt: z.string().nullable(),
    meetingUrl: z.string().nullable(),
    notes: z.string().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "CourseLiveSession" });

export const createLiveSessionRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime().nullable().optional(),
    courseId: z.string().min(1).max(128).nullable().optional(),
    meetingUrl: z.string().trim().max(500).nullable().optional(),
    notes: z.string().trim().max(2000).nullable().optional(),
  })
  .meta({ id: "CreateCourseLiveSessionRequest" });

export const updateLiveSessionRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    startsAt: z.iso.datetime().optional(),
    endsAt: z.iso.datetime().nullable().optional(),
    courseId: z.string().min(1).max(128).nullable().optional(),
    meetingUrl: z.string().trim().max(500).nullable().optional(),
    notes: z.string().trim().max(2000).nullable().optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update",
  )
  .meta({ id: "UpdateCourseLiveSessionRequest" });

export const courseDoubtSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    authorUserId: z.string().min(1),
    authorName: z.string().min(1),
    body: z.string().min(1),
    upvotes: z.number().int(),
    replyBody: z.string().nullable(),
    replyAuthorUserId: z.string().nullable(),
    replyAt: z.string().nullable(),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "CourseDoubt" });

export const createDoubtRequestSchema = z
  .object({
    courseId: z.string().min(1).max(128),
    body: z.string().trim().min(1).max(4000),
  })
  .meta({ id: "CreateCourseDoubtRequest" });

export const replyDoubtRequestSchema = z
  .object({ body: z.string().trim().min(1).max(4000) })
  .meta({ id: "ReplyCourseDoubtRequest" });

export const teacherProfileSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    subjects: z.array(z.string()),
    bio: z.string().nullable(),
    phone: z.string().nullable(),
    avatarInitials: z.string(),
    avatarUrl: z.string().nullable(),
    status: z.enum(["active", "disabled"]),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "TeacherMeProfile" });

export const updateTeacherMeRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    subjects: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
    bio: z.string().trim().max(2000).nullable().optional(),
    phone: z.string().trim().max(40).nullable().optional(),
    avatarInitials: z.string().trim().max(3).optional(),
    avatarUrl: z.string().trim().max(300_000).nullable().optional(),
  })
  .refine(
    (value) => Object.values(value).some((field) => field !== undefined),
    "Provide at least one field to update",
  )
  .meta({ id: "UpdateTeacherMeRequest" });

export const submissionsListResponseSchema = listEnvelope(
  courseSubmissionSchema,
  "CourseSubmissionsListResponse",
);
export const announcementsListResponseSchema = listEnvelope(
  courseAnnouncementSchema,
  "CourseAnnouncementsListResponse",
);
export const liveSessionsListResponseSchema = listEnvelope(
  courseLiveSessionSchema,
  "CourseLiveSessionsListResponse",
);
export const doubtsListResponseSchema = listEnvelope(
  courseDoubtSchema,
  "CourseDoubtsListResponse",
);
export const progressListResponseSchema = listEnvelope(
  courseProgressSchema,
  "CourseProgressListResponse",
);
export const progressResponseSchema = dataEnvelope(
  courseProgressSchema,
  "CourseProgressResponse",
);
export const submissionResponseSchema = dataEnvelope(
  courseSubmissionSchema,
  "CourseSubmissionResponse",
);
export const announcementResponseSchema = dataEnvelope(
  courseAnnouncementSchema,
  "CourseAnnouncementResponse",
);
export const liveSessionResponseSchema = dataEnvelope(
  courseLiveSessionSchema,
  "CourseLiveSessionResponse",
);
export const doubtResponseSchema = dataEnvelope(
  courseDoubtSchema,
  "CourseDoubtResponse",
);
export const teacherMeResponseSchema = dataEnvelope(
  teacherProfileSchema,
  "TeacherMeResponse",
);

export type CourseProgress = z.infer<typeof courseProgressSchema>;
export type CourseAssignmentSubmission = z.infer<typeof courseSubmissionSchema>;
export type CourseAnnouncement = z.infer<typeof courseAnnouncementSchema>;
export type CourseLiveSession = z.infer<typeof courseLiveSessionSchema>;
export type CourseDoubt = z.infer<typeof courseDoubtSchema>;
export type UpsertCourseProgressRequest = z.infer<
  typeof upsertProgressRequestSchema
>;
export type SubmitCourseAssignmentRequest = z.infer<
  typeof submitAssignmentRequestSchema
>;
export type GradeCourseSubmissionRequest = z.infer<
  typeof gradeSubmissionRequestSchema
>;
export type CreateCourseAnnouncementRequest = z.infer<
  typeof createAnnouncementRequestSchema
>;
export type CreateCourseLiveSessionRequest = z.infer<
  typeof createLiveSessionRequestSchema
>;
export type UpdateCourseLiveSessionRequest = z.infer<
  typeof updateLiveSessionRequestSchema
>;
export type CreateCourseDoubtRequest = z.infer<typeof createDoubtRequestSchema>;
export type ReplyCourseDoubtRequest = z.infer<typeof replyDoubtRequestSchema>;
export type UpdateTeacherMeRequest = z.infer<
  typeof updateTeacherMeRequestSchema
>;
export type TeacherMeProfile = z.infer<typeof teacherProfileSchema>;
