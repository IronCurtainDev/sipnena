import type {
  AddCourseClassMemberRequest,
  AssignCourseToClassesRequest,
  CreateCourseClassRequest,
  PaginationRequest,
} from "@repo/contracts";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import {
  courseClass,
  courseClassAssignment,
  courseClassMember,
} from "../../db/schema/courses-ops";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { ensureEnrollment } from "./courses.enrollment-db";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";

async function requireOwnedClass(
  env: Bindings,
  ownerUserId: string,
  classId: string,
) {
  const [row] = await createDb(env.DB)
    .select()
    .from(courseClass)
    .where(eq(courseClass.id, classId))
    .limit(1);
  if (!row) {
    throw new AppError("COURSE_CLASS_NOT_FOUND", "Class not found", 404);
  }
  if (row.ownerUserId !== ownerUserId) {
    throw new AppError("FORBIDDEN", "You do not own this class", 403);
  }
  return row;
}

async function memberIdsForClass(
  db: ReturnType<typeof createDb>,
  classId: string,
) {
  const rows = await db
    .select({ studentUserId: courseClassMember.studentUserId })
    .from(courseClassMember)
    .where(eq(courseClassMember.classId, classId));
  return rows.map((r) => r.studentUserId);
}

async function enrollClassInAssignedCourses(
  env: Bindings,
  classId: string,
  studentUserId: string,
) {
  const db = createDb(env.DB);
  const assignments = await db
    .select({ courseId: courseClassAssignment.courseId })
    .from(courseClassAssignment)
    .where(eq(courseClassAssignment.classId, classId));
  for (const row of assignments) {
    await ensureEnrollment(db, {
      courseId: row.courseId,
      studentUserId,
      source: "class-assignment",
      classId,
    });
  }
}

function mapClass(
  row: typeof courseClass.$inferSelect,
  studentUserIds: string[],
) {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    name: row.name,
    grade: row.grade as 6 | 7 | 8 | 9 | 10 | 11,
    medium: row.medium as "si" | "ta" | "en",
    year: row.year,
    inviteCode: row.inviteCode,
    studentUserIds,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function listOwnClasses(
  env: Bindings,
  ownerUserId: string,
  input: PaginationRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  const db = createDb(env.DB);
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseClass.updatedAt}, ${courseClass.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const rows = await db
    .select()
    .from(courseClass)
    .where(and(eq(courseClass.ownerUserId, ownerUserId), pageFilter))
    .orderBy(desc(courseClass.updatedAt), desc(courseClass.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const classIds = page.map((r) => r.id);
  const members =
    classIds.length === 0
      ? []
      : await db
          .select()
          .from(courseClassMember)
          .where(inArray(courseClassMember.classId, classIds));
  const membersByClass = new Map<string, string[]>();
  for (const m of members) {
    const list = membersByClass.get(m.classId) ?? [];
    list.push(m.studentUserId);
    membersByClass.set(m.classId, list);
  }
  const last = page.at(-1);
  return {
    data: page.map((row) => mapClass(row, membersByClass.get(row.id) ?? [])),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.updatedAt, last.id)
          : null,
    },
  };
}

export async function createClass(
  env: Bindings,
  ownerUserId: string,
  input: CreateCourseClassRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  const db = createDb(env.DB);
  const now = nowIso();
  const id = crypto.randomUUID();
  await db.insert(courseClass).values({
    id,
    ownerUserId,
    name: input.name.trim(),
    grade: input.grade,
    medium: input.medium,
    year: input.year,
    inviteCode: input.inviteCode?.trim() || null,
    createdAt: now,
    updatedAt: now,
  });
  const [row] = await db
    .select()
    .from(courseClass)
    .where(eq(courseClass.id, id))
    .limit(1);
  return mapClass(row!, []);
}

export async function addClassMember(
  env: Bindings,
  ownerUserId: string,
  classId: string,
  input: AddCourseClassMemberRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedClass(env, ownerUserId, classId);
  const db = createDb(env.DB);
  const studentUserId = input.studentUserId;
  const [existing] = await db
    .select()
    .from(courseClassMember)
    .where(
      and(
        eq(courseClassMember.classId, classId),
        eq(courseClassMember.studentUserId, studentUserId),
      ),
    )
    .limit(1);
  if (!existing) {
    await db.insert(courseClassMember).values({
      id: crypto.randomUUID(),
      classId,
      studentUserId,
      addedAt: nowIso(),
    });
    await enrollClassInAssignedCourses(env, classId, studentUserId);
  }
  const studentUserIds = await memberIdsForClass(db, classId);
  const [row] = await db
    .select()
    .from(courseClass)
    .where(eq(courseClass.id, classId))
    .limit(1);
  return mapClass(row!, studentUserIds);
}

export async function removeClassMember(
  env: Bindings,
  ownerUserId: string,
  classId: string,
  studentUserId: string,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedClass(env, ownerUserId, classId);
  const db = createDb(env.DB);
  await db
    .delete(courseClassMember)
    .where(
      and(
        eq(courseClassMember.classId, classId),
        eq(courseClassMember.studentUserId, studentUserId),
      ),
    );
  const [row] = await db
    .select()
    .from(courseClass)
    .where(eq(courseClass.id, classId))
    .limit(1);
  const studentUserIds = await memberIdsForClass(db, classId);
  return mapClass(row!, studentUserIds);
}

export async function assignCourseToClasses(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: AssignCourseToClassesRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const now = nowIso();
  for (const classId of input.classIds) {
    await requireOwnedClass(env, ownerUserId, classId);
    const [existingAssignment] = await db
      .select({ id: courseClassAssignment.id })
      .from(courseClassAssignment)
      .where(
        and(
          eq(courseClassAssignment.courseId, courseId),
          eq(courseClassAssignment.classId, classId),
        ),
      )
      .limit(1);
    if (!existingAssignment) {
      await db.insert(courseClassAssignment).values({
        id: crypto.randomUUID(),
        courseId,
        classId,
        startAt: input.startAt ?? null,
        dueAt: input.dueAt ?? null,
        unitDueDatesJson: "{}",
        createdAt: now,
      });
    }
    const members = await memberIdsForClass(db, classId);
    for (const studentUserId of members) {
      await ensureEnrollment(db, {
        courseId,
        studentUserId,
        source: "class-assignment",
        classId,
      });
    }
  }
}
