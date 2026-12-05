import type {
  CreateCourseLessonRequest,
  CreateCourseUnitRequest,
  ReorderCourseUnitsRequest,
  UpdateCourseLessonRequest,
  UpdateCourseUnitRequest,
} from "@repo/contracts";
import { and, asc, eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import { courseLesson, courseUnit } from "../../db/schema/courses";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";
import { mapLesson, mapUnit } from "./courses.mappers";
import { getCourseDetail } from "./courses.queries";

export async function addUnit(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: CreateCourseUnitRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const existing = await db
    .select({ id: courseUnit.id })
    .from(courseUnit)
    .where(eq(courseUnit.courseId, courseId));
  const now = nowIso();
  const id = crypto.randomUUID();
  await db.insert(courseUnit).values({
    id,
    courseId,
    title: input.title.trim(),
    sortOrder: existing.length,
    status: "draft",
    nieUnitId: input.nieUnitId ?? null,
    createdAt: now,
    updatedAt: now,
  });
  const [row] = await db
    .select()
    .from(courseUnit)
    .where(eq(courseUnit.id, id))
    .limit(1);
  return mapUnit(row!);
}

export async function updateUnit(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  unitId: string,
  input: UpdateCourseUnitRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [existing] = await db
    .select()
    .from(courseUnit)
    .where(and(eq(courseUnit.id, unitId), eq(courseUnit.courseId, courseId)))
    .limit(1);
  if (!existing) {
    throw new AppError("COURSE_UNIT_NOT_FOUND", "Unit not found", 404);
  }
  const patch: Record<string, unknown> = { updatedAt: nowIso() };
  if (input.title !== undefined) patch.title = input.title;
  if (input.status !== undefined) patch.status = input.status;
  if (input.releaseAt !== undefined) patch.releaseAt = input.releaseAt;
  if (input.nieUnitId !== undefined) patch.nieUnitId = input.nieUnitId;
  if (input.order !== undefined) patch.sortOrder = input.order;
  await db.update(courseUnit).set(patch).where(eq(courseUnit.id, unitId));
  const [row] = await db
    .select()
    .from(courseUnit)
    .where(eq(courseUnit.id, unitId))
    .limit(1);
  return mapUnit(row!);
}

export async function reorderUnits(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: ReorderCourseUnitsRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const now = nowIso();
  for (const [index, unitId] of input.unitIds.entries()) {
    await db
      .update(courseUnit)
      .set({ sortOrder: index, updatedAt: now })
      .where(and(eq(courseUnit.id, unitId), eq(courseUnit.courseId, courseId)));
  }
  return getCourseDetail(env.DB, courseId, ownerUserId);
}

export async function deleteUnit(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  unitId: string,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [existing] = await db
    .select({ id: courseUnit.id })
    .from(courseUnit)
    .where(and(eq(courseUnit.id, unitId), eq(courseUnit.courseId, courseId)))
    .limit(1);
  if (!existing) {
    throw new AppError("COURSE_UNIT_NOT_FOUND", "Unit not found", 404);
  }
  await db.delete(courseUnit).where(eq(courseUnit.id, unitId));
}

export async function addLesson(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: CreateCourseLessonRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [unit] = await db
    .select({ id: courseUnit.id })
    .from(courseUnit)
    .where(
      and(eq(courseUnit.id, input.unitId), eq(courseUnit.courseId, courseId)),
    )
    .limit(1);
  if (!unit) {
    throw new AppError("COURSE_UNIT_NOT_FOUND", "Unit not found", 404);
  }
  const siblings = await db
    .select({ id: courseLesson.id })
    .from(courseLesson)
    .where(eq(courseLesson.unitId, input.unitId));
  const now = nowIso();
  const id = crypto.randomUUID();
  await db.insert(courseLesson).values({
    id,
    courseId,
    unitId: input.unitId,
    title: input.title.trim(),
    kind: input.kind ?? "reading",
    sortOrder: siblings.length,
    status: "draft",
    durationMin: input.durationMin ?? null,
    isFreePreview: input.isFreePreview ?? false,
    itemsJson: JSON.stringify(input.items ?? []),
    quizId: input.quizId ?? null,
    dueAt: input.dueAt ?? null,
    createdAt: now,
    updatedAt: now,
  });
  const [row] = await db
    .select()
    .from(courseLesson)
    .where(eq(courseLesson.id, id))
    .limit(1);
  return mapLesson(row!);
}

export async function updateLesson(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  lessonId: string,
  input: UpdateCourseLessonRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [existing] = await db
    .select()
    .from(courseLesson)
    .where(
      and(eq(courseLesson.id, lessonId), eq(courseLesson.courseId, courseId)),
    )
    .limit(1);
  if (!existing) {
    throw new AppError("COURSE_LESSON_NOT_FOUND", "Lesson not found", 404);
  }
  const patch: Record<string, unknown> = { updatedAt: nowIso() };
  if (input.title !== undefined) patch.title = input.title;
  if (input.kind !== undefined) patch.kind = input.kind;
  if (input.status !== undefined) patch.status = input.status;
  if (input.durationMin !== undefined) patch.durationMin = input.durationMin;
  if (input.releaseAt !== undefined) patch.releaseAt = input.releaseAt;
  if (input.dueAt !== undefined) patch.dueAt = input.dueAt;
  if (input.isFreePreview !== undefined) {
    patch.isFreePreview = input.isFreePreview;
  }
  if (input.items !== undefined) patch.itemsJson = JSON.stringify(input.items);
  if (input.quizId !== undefined) patch.quizId = input.quizId;
  if (input.unitId !== undefined) patch.unitId = input.unitId;
  if (input.order !== undefined) patch.sortOrder = input.order;
  await db.update(courseLesson).set(patch).where(eq(courseLesson.id, lessonId));
  const [row] = await db
    .select()
    .from(courseLesson)
    .where(eq(courseLesson.id, lessonId))
    .limit(1);
  return mapLesson(row!);
}

export async function deleteLesson(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  lessonId: string,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const [existing] = await db
    .select({ id: courseLesson.id })
    .from(courseLesson)
    .where(
      and(eq(courseLesson.id, lessonId), eq(courseLesson.courseId, courseId)),
    )
    .limit(1);
  if (!existing) {
    throw new AppError("COURSE_LESSON_NOT_FOUND", "Lesson not found", 404);
  }
  await db.delete(courseLesson).where(eq(courseLesson.id, lessonId));
}

export async function listUnitsForCourse(d1: D1Database, courseId: string) {
  const rows = await createDb(d1)
    .select()
    .from(courseUnit)
    .where(eq(courseUnit.courseId, courseId))
    .orderBy(asc(courseUnit.sortOrder), asc(courseUnit.id));
  return rows.map(mapUnit);
}
