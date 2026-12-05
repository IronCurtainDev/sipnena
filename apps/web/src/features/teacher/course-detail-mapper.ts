import type { CourseDetail, CourseLesson, CourseUnit } from "@repo/contracts";
import type { Course, Lesson, Unit } from "@/data/courses";
import { itemsFromApi } from "./course-item-adapter";

export function detailToCourse(detail: CourseDetail): Course {
  return {
    id: detail.id,
    title: detail.title,
    subject: detail.subject,
    grade: detail.grade,
    medium: detail.medium,
    term: detail.term,
    description: detail.description,
    isFree: detail.isFree,
    priceLkr: detail.priceLkr,
    status: detail.status,
    visibility: detail.visibility,
    audience: detail.audience,
    releaseAt: detail.releaseAt ?? undefined,
    teacherId: detail.ownerUserId,
    teacherName: detail.teacherName ?? undefined,
    coverImageUrl: detail.coverImageUrl ?? undefined,
    syllabusRef: detail.syllabusRef ?? undefined,
    hoursLabel: detail.hoursLabel ?? undefined,
    createdAt: detail.createdAt,
    updatedAt: detail.updatedAt,
  };
}

export function detailToUnits(detail: CourseDetail): Unit[] {
  return [...detail.units].sort((a, b) => a.order - b.order).map(unitFromApi);
}

export function detailToLessons(detail: CourseDetail): Lesson[] {
  return detail.lessons.map(lessonFromApi);
}

function unitFromApi(unit: CourseUnit): Unit {
  return {
    id: unit.id,
    courseId: unit.courseId,
    title: unit.title,
    order: unit.order,
    status: unit.status,
    releaseAt: unit.releaseAt ?? undefined,
    nieUnitId: unit.nieUnitId ?? undefined,
  };
}

export function lessonFromApi(lesson: CourseLesson): Lesson {
  return {
    id: lesson.id,
    courseId: lesson.courseId,
    unitId: lesson.unitId,
    order: lesson.order,
    kind: lesson.kind,
    title: lesson.title,
    durationMin: lesson.durationMin ?? undefined,
    status: lesson.status,
    releaseAt: lesson.releaseAt ?? undefined,
    dueAt: lesson.dueAt ?? undefined,
    isFreePreview: lesson.isFreePreview,
    items: itemsFromApi(lesson.items),
    quizId: lesson.quizId ?? undefined,
  };
}

export function statusCounts(lessons: Lesson[]) {
  const publishedLessons = lessons.filter(
    (l) => l.status === "published",
  ).length;
  const scheduledLessons = lessons.filter(
    (l) => l.status === "scheduled",
  ).length;
  const draftLessons = lessons.filter((l) => l.status === "draft").length;
  return {
    totalLessons: lessons.length,
    publishedLessons,
    scheduledLessons,
    draftLessons,
  };
}
