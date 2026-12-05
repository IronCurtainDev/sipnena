import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth.generated";

export const course = sqliteTable(
  "course",
  {
    id: text("id").primaryKey(),
    ownerUserId: text("owner_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    subject: text("subject").notNull(),
    grade: integer("grade").notNull(),
    medium: text("medium").notNull(),
    term: integer("term").notNull().default(1),
    description: text("description").notNull().default(""),
    isFree: integer("is_free", { mode: "boolean" }).notNull().default(true),
    priceLkr: integer("price_lkr"),
    status: text("status").notNull().default("draft"),
    visibility: text("visibility").notNull().default("public"),
    audience: text("audience").notNull().default("student"),
    releaseAt: text("release_at"),
    teacherName: text("teacher_name"),
    coverImageUrl: text("cover_image_url"),
    syllabusRef: text("syllabus_ref"),
    hoursLabel: text("hours_label"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("course_owner_updated_id_idx").on(
      table.ownerUserId,
      table.updatedAt,
      table.id,
    ),
    index("course_catalog_idx").on(
      table.status,
      table.visibility,
      table.updatedAt,
      table.id,
    ),
  ],
);

export const courseUnit = sqliteTable(
  "course_unit",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    status: text("status").notNull().default("draft"),
    releaseAt: text("release_at"),
    nieUnitId: text("nie_unit_id"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("course_unit_course_order_idx").on(table.courseId, table.sortOrder),
  ],
);

export const courseLesson = sqliteTable(
  "course_lesson",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    unitId: text("unit_id")
      .notNull()
      .references(() => courseUnit.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    kind: text("kind").notNull().default("reading"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: text("status").notNull().default("draft"),
    durationMin: integer("duration_min"),
    releaseAt: text("release_at"),
    dueAt: text("due_at"),
    isFreePreview: integer("is_free_preview", { mode: "boolean" })
      .notNull()
      .default(false),
    itemsJson: text("items_json").notNull().default("[]"),
    quizId: text("quiz_id"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("course_lesson_unit_order_idx").on(table.unitId, table.sortOrder),
    index("course_lesson_course_idx").on(table.courseId, table.id),
  ],
);

export const courseQuiz = sqliteTable(
  "course_quiz",
  {
    id: text("id").primaryKey(),
    ownerUserId: text("owner_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    courseId: text("course_id").references(() => course.id, {
      onDelete: "set null",
    }),
    unitId: text("unit_id"),
    title: text("title").notNull(),
    subject: text("subject"),
    grade: integer("grade"),
    passMark: integer("pass_mark").notNull().default(50),
    timeLimitMin: integer("time_limit_min"),
    retriesAllowed: text("retries_allowed").notNull().default("unlimited"),
    dueAt: text("due_at"),
    status: text("status").notNull().default("draft"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("course_quiz_owner_updated_idx").on(
      table.ownerUserId,
      table.updatedAt,
      table.id,
    ),
    index("course_quiz_course_idx").on(table.courseId, table.id),
  ],
);

export const courseQuestion = sqliteTable(
  "course_question",
  {
    id: text("id").primaryKey(),
    ownerUserId: text("owner_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    quizId: text("quiz_id").references(() => courseQuiz.id, {
      onDelete: "set null",
    }),
    prompt: text("prompt").notNull(),
    optionsJson: text("options_json").notNull(),
    correctIndex: integer("correct_index").notNull(),
    explanation: text("explanation").notNull().default(""),
    subject: text("subject").notNull(),
    grade: integer("grade").notNull(),
    nieUnitId: text("nie_unit_id"),
    source: text("source"),
    sourceRef: text("source_ref"),
    difficulty: integer("difficulty"),
    imageUrl: text("image_url"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("course_question_owner_idx").on(table.ownerUserId, table.id),
    index("course_question_quiz_idx").on(table.quizId, table.id),
  ],
);
