import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth.generated";
import { course, courseLesson } from "./courses";

export const courseLearningEvent = sqliteTable(
  "course_learning_event",
  {
    id: text("id").primaryKey(),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").references(() => courseLesson.id, {
      onDelete: "set null",
    }),
    eventType: text("event_type").notNull(),
    summary: text("summary").notNull(),
    metadataJson: text("metadata_json").notNull().default("{}"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    index("course_learning_event_student_created_idx").on(
      table.studentUserId,
      table.createdAt,
      table.id,
    ),
    index("course_learning_event_course_student_created_idx").on(
      table.courseId,
      table.studentUserId,
      table.createdAt,
      table.id,
    ),
  ],
);
