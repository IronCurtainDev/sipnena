import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth.generated";
import { course, courseLesson } from "./courses";

export const courseEnrollment = sqliteTable(
  "course_enrollment",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    classId: text("class_id"),
    source: text("source").notNull(),
    enrolledAt: text("enrolled_at").notNull(),
  },
  (table) => [
    uniqueIndex("course_enrollment_course_student_uidx").on(
      table.courseId,
      table.studentUserId,
    ),
    index("course_enrollment_student_idx").on(
      table.studentUserId,
      table.enrolledAt,
    ),
  ],
);

export const courseAccessRequest = sqliteTable(
  "course_access_request",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    studentName: text("student_name").notNull(),
    status: text("status").notNull().default("pending"),
    requestedAt: text("requested_at").notNull(),
    decidedAt: text("decided_at"),
  },
  (table) => [
    index("course_access_request_course_status_idx").on(
      table.courseId,
      table.status,
      table.requestedAt,
    ),
  ],
);

export const courseProgress = sqliteTable(
  "course_progress",
  {
    id: text("id").primaryKey(),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => courseLesson.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("not-started"),
    watchedSec: integer("watched_sec"),
    lastPositionSec: integer("last_position_sec"),
    videoDurationSec: integer("video_duration_sec"),
    watchedRangesJson: text("watched_ranges_json").notNull().default("[]"),
    viewCount: integer("view_count").notNull().default(0),
    firstStartedAt: text("first_started_at"),
    completedAt: text("completed_at"),
    studentNotes: text("student_notes"),
    quizAttemptsJson: text("quiz_attempts_json").notNull().default("[]"),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("course_progress_student_lesson_uidx").on(
      table.studentUserId,
      table.lessonId,
    ),
    index("course_progress_course_idx").on(table.courseId, table.studentUserId),
  ],
);

export const courseClass = sqliteTable(
  "course_class",
  {
    id: text("id").primaryKey(),
    ownerUserId: text("owner_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    grade: integer("grade").notNull(),
    medium: text("medium").notNull(),
    year: integer("year").notNull(),
    inviteCode: text("invite_code"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("course_class_owner_updated_idx").on(
      table.ownerUserId,
      table.updatedAt,
      table.id,
    ),
  ],
);

export const courseClassMember = sqliteTable(
  "course_class_member",
  {
    id: text("id").primaryKey(),
    classId: text("class_id")
      .notNull()
      .references(() => courseClass.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    addedAt: text("added_at").notNull(),
  },
  (table) => [
    uniqueIndex("course_class_member_uidx").on(
      table.classId,
      table.studentUserId,
    ),
  ],
);

export const courseClassAssignment = sqliteTable(
  "course_class_assignment",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    classId: text("class_id")
      .notNull()
      .references(() => courseClass.id, { onDelete: "cascade" }),
    startAt: text("start_at"),
    dueAt: text("due_at"),
    unitDueDatesJson: text("unit_due_dates_json").notNull().default("{}"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("course_class_assignment_uidx").on(
      table.courseId,
      table.classId,
    ),
  ],
);

export const courseAssignmentSubmission = sqliteTable(
  "course_assignment_submission",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => courseLesson.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    studentName: text("student_name").notNull(),
    textBody: text("text_body").notNull().default(""),
    fileId: text("file_id"),
    photoLabel: text("photo_label"),
    submittedAt: text("submitted_at").notNull(),
    score: integer("score"),
    maxScore: integer("max_score").notNull().default(100),
    teacherComment: text("teacher_comment"),
    gradedAt: text("graded_at"),
  },
  (table) => [
    uniqueIndex("course_submission_lesson_student_uidx").on(
      table.lessonId,
      table.studentUserId,
    ),
    index("course_submission_course_idx").on(table.courseId, table.submittedAt),
  ],
);

export const courseAnnouncement = sqliteTable(
  "course_announcement",
  {
    id: text("id").primaryKey(),
    ownerUserId: text("owner_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    classId: text("class_id"),
    courseId: text("course_id").references(() => course.id, {
      onDelete: "cascade",
    }),
    message: text("message").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    index("course_announcement_course_idx").on(table.courseId, table.createdAt),
    index("course_announcement_owner_idx").on(
      table.ownerUserId,
      table.createdAt,
    ),
  ],
);

export const courseLiveSession = sqliteTable(
  "course_live_session",
  {
    id: text("id").primaryKey(),
    ownerUserId: text("owner_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    courseId: text("course_id").references(() => course.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    startsAt: text("starts_at").notNull(),
    endsAt: text("ends_at"),
    meetingUrl: text("meeting_url"),
    notes: text("notes"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("course_live_session_owner_starts_idx").on(
      table.ownerUserId,
      table.startsAt,
    ),
  ],
);

export const courseDoubt = sqliteTable(
  "course_doubt",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    authorName: text("author_name").notNull(),
    body: text("body").notNull(),
    upvotes: integer("upvotes").notNull().default(0),
    replyBody: text("reply_body"),
    replyAuthorUserId: text("reply_author_user_id"),
    replyAt: text("reply_at"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    index("course_doubt_course_created_idx").on(
      table.courseId,
      table.createdAt,
    ),
  ],
);
