import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth.generated";

export const teacherProfile = sqliteTable(
  "teacher_profile",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    subjectsJson: text("subjects_json").notNull().default("[]"),
    bio: text("bio"),
    phone: text("phone"),
    avatarInitials: text("avatar_initials").notNull().default(""),
    avatarUrl: text("avatar_url"),
    status: text("status").notNull().default("active"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("teacher_profile_created_id_idx").on(table.createdAt, table.userId),
  ],
);

export const studentProfile = sqliteTable(
  "student_profile",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    grade: integer("grade").notNull(),
    medium: text("medium").notNull(),
    subjectsJson: text("subjects_json").notNull().default("[]"),
    avatarInitials: text("avatar_initials").notNull().default(""),
    nameLocked: integer("name_locked", { mode: "boolean" })
      .notNull()
      .default(false),
    phone: text("phone"),
    notes: text("notes"),
    status: text("status").notNull().default("active"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("student_profile_created_id_idx").on(table.createdAt, table.userId),
  ],
);

export const parentStudentLink = sqliteTable(
  "parent_student_link",
  {
    id: text("id").primaryKey(),
    guardianUserId: text("guardian_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    relationship: text("relationship").notNull(),
    createdByUserId: text("created_by_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("parent_student_link_guardian_student_uidx").on(
      table.guardianUserId,
      table.studentUserId,
    ),
    index("parent_student_link_student_idx").on(table.studentUserId),
    index("parent_student_link_created_id_idx").on(table.createdAt, table.id),
  ],
);

export const parentLinkRequest = sqliteTable(
  "parent_link_request",
  {
    id: text("id").primaryKey(),
    guardianUserId: text("guardian_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    childName: text("child_name").notNull(),
    childEmail: text("child_email"),
    childGrade: integer("child_grade"),
    childMedium: text("child_medium"),
    contactPhone: text("contact_phone"),
    relationship: text("relationship").notNull(),
    note: text("note").notNull().default(""),
    status: text("status").notNull().default("pending"),
    rejectionReason: text("rejection_reason"),
    resolvedByUserId: text("resolved_by_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: text("created_at").notNull(),
    resolvedAt: text("resolved_at"),
  },
  (table) => [
    index("parent_link_request_status_created_idx").on(
      table.status,
      table.createdAt,
      table.id,
    ),
  ],
);

export const parentGuardianReport = sqliteTable(
  "parent_guardian_report",
  {
    id: text("id").primaryKey(),
    reporterGuardianUserId: text("reporter_guardian_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    targetGuardianUserId: text("target_guardian_user_id").references(
      () => user.id,
      { onDelete: "set null" },
    ),
    targetGuardianName: text("target_guardian_name").notNull().default(""),
    reason: text("reason").notNull(),
    details: text("details").notNull(),
    status: text("status").notNull().default("open"),
    resolutionNote: text("resolution_note"),
    resolvedByUserId: text("resolved_by_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: text("created_at").notNull(),
    resolvedAt: text("resolved_at"),
  },
  (table) => [
    index("parent_guardian_report_status_created_idx").on(
      table.status,
      table.createdAt,
      table.id,
    ),
  ],
);
