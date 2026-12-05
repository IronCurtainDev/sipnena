import type {
  CreateCourseRequest,
  DuplicateCourseRequest,
  UpdateCourseRequest,
} from "@repo/contracts";
import { eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import { course, courseLesson, courseUnit } from "../../db/schema/courses";
import type { Bindings } from "../../types/bindings";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";
import { getCourseDetail } from "./courses.queries";

export async function createCourse(
  env: Bindings,
  ownerUserId: string,
  teacherName: string,
  input: CreateCourseRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  const db = createDb(env.DB);
  const id = crypto.randomUUID();
  const now = nowIso();
  const unitTitles = input.initialUnitTitles ?? [];
  await db.insert(course).values({
    id,
    ownerUserId,
    title: input.title.trim(),
    subject: input.subject.trim(),
    grade: input.grade,
    medium: input.medium,
    term: input.term,
    description: input.description ?? "",
    isFree: input.isFree ?? true,
    priceLkr: input.priceLkr ?? null,
    status: "draft",
    visibility: input.visibility ?? "public",
    audience: input.audience ?? "student",
    teacherName,
    coverImageUrl: input.coverImageUrl ?? null,
    syllabusRef: input.syllabusRef ?? null,
    hoursLabel: input.hoursLabel ?? null,
    createdAt: now,
    updatedAt: now,
  });
  if (unitTitles.length) {
    await db.insert(courseUnit).values(
      unitTitles.map((title, index) => ({
        id: crypto.randomUUID(),
        courseId: id,
        title,
        sortOrder: index,
        status: "draft",
        createdAt: now,
        updatedAt: now,
      })),
    );
  }
  return getCourseDetail(env.DB, id, ownerUserId);
}

export async function updateCourse(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: UpdateCourseRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  const db = createDb(env.DB);
  const now = nowIso();
  const patch: Record<string, unknown> = { updatedAt: now };
  for (const key of [
    "title",
    "subject",
    "grade",
    "medium",
    "term",
    "description",
    "isFree",
    "priceLkr",
    "status",
    "visibility",
    "audience",
    "releaseAt",
    "coverImageUrl",
    "syllabusRef",
    "hoursLabel",
    "teacherName",
  ] as const) {
    if (input[key] !== undefined) patch[key] = input[key];
  }
  await db.update(course).set(patch).where(eq(course.id, courseId));
  if (input.status === "published") {
    await db
      .update(courseUnit)
      .set({ status: "published", updatedAt: now })
      .where(eq(courseUnit.courseId, courseId));
    await db
      .update(courseLesson)
      .set({ status: "published", updatedAt: now })
      .where(eq(courseLesson.courseId, courseId));
  }
  return getCourseDetail(env.DB, courseId, ownerUserId);
}

export async function deleteCourse(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedCourse(env, ownerUserId, courseId);
  await createDb(env.DB).delete(course).where(eq(course.id, courseId));
}

export async function duplicateCourse(
  env: Bindings,
  ownerUserId: string,
  courseId: string,
  input: DuplicateCourseRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  const detail = await getCourseDetail(env.DB, courseId, ownerUserId);
  if (detail.ownerUserId !== ownerUserId) {
    await requireOwnedCourse(env, ownerUserId, courseId);
  }
  const db = createDb(env.DB);
  const now = nowIso();
  const newCourseId = crypto.randomUUID();
  const unitIdMap = new Map<string, string>();
  await db.insert(course).values({
    id: newCourseId,
    ownerUserId,
    title: `${detail.title} (Copy)`,
    subject: detail.subject,
    grade: detail.grade,
    medium: input.medium ?? detail.medium,
    term: detail.term,
    description: detail.description,
    isFree: detail.isFree,
    priceLkr: detail.priceLkr,
    status: "draft",
    visibility: detail.visibility,
    audience: detail.audience,
    teacherName: detail.teacherName,
    coverImageUrl: detail.coverImageUrl,
    syllabusRef: detail.syllabusRef,
    hoursLabel: detail.hoursLabel,
    createdAt: now,
    updatedAt: now,
  });
  for (const unit of detail.units) {
    const newUnitId = crypto.randomUUID();
    unitIdMap.set(unit.id, newUnitId);
    await db.insert(courseUnit).values({
      id: newUnitId,
      courseId: newCourseId,
      title: unit.title,
      sortOrder: unit.order,
      status: "draft",
      nieUnitId: unit.nieUnitId,
      createdAt: now,
      updatedAt: now,
    });
  }
  for (const lesson of detail.lessons) {
    const unitId = unitIdMap.get(lesson.unitId);
    if (!unitId) continue;
    await db.insert(courseLesson).values({
      id: crypto.randomUUID(),
      courseId: newCourseId,
      unitId,
      title: lesson.title,
      kind: lesson.kind,
      sortOrder: lesson.order,
      status: "draft",
      durationMin: lesson.durationMin,
      isFreePreview: lesson.isFreePreview,
      itemsJson: JSON.stringify(lesson.items),
      quizId: null,
      createdAt: now,
      updatedAt: now,
    });
  }
  return getCourseDetail(env.DB, newCourseId, ownerUserId);
}
