import type {
  Course,
  CourseDetail,
  CourseLesson,
  CourseUnit,
} from "@repo/contracts";
import type {
  course as courseTable,
  courseLesson as lessonTable,
  courseUnit as unitTable,
} from "../../db/schema/courses";
import {
  posterFromLessonItemsJson,
  withDerivedCoverImageUrl,
} from "./courses.cover-preview";

type CourseRow = typeof courseTable.$inferSelect;
type UnitRow = typeof unitTable.$inferSelect;
type LessonRow = typeof lessonTable.$inferSelect;

function parseItems(raw: string): CourseLesson["items"] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CourseLesson["items"][number] =>
        Boolean(item) && typeof item === "object",
    );
  } catch {
    return [];
  }
}

export function mapCourse(
  row: CourseRow,
  options?: { derivedCoverImageUrl?: string | null },
): Course {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    title: row.title,
    subject: row.subject,
    grade: row.grade as Course["grade"],
    medium: row.medium as Course["medium"],
    term: row.term as Course["term"],
    description: row.description,
    isFree: row.isFree,
    priceLkr: row.priceLkr,
    status: row.status as Course["status"],
    visibility: row.visibility as Course["visibility"],
    audience: row.audience as Course["audience"],
    releaseAt: row.releaseAt,
    teacherName: row.teacherName,
    coverImageUrl: withDerivedCoverImageUrl(
      row.coverImageUrl,
      options?.derivedCoverImageUrl,
    ),
    syllabusRef: row.syllabusRef,
    hoursLabel: row.hoursLabel,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function mapUnit(row: UnitRow): CourseUnit {
  return {
    id: row.id,
    courseId: row.courseId,
    title: row.title,
    order: row.sortOrder,
    status: row.status as CourseUnit["status"],
    releaseAt: row.releaseAt,
    nieUnitId: row.nieUnitId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function mapLesson(row: LessonRow): CourseLesson {
  return {
    id: row.id,
    courseId: row.courseId,
    unitId: row.unitId,
    title: row.title,
    kind: row.kind as CourseLesson["kind"],
    order: row.sortOrder,
    status: row.status as CourseLesson["status"],
    durationMin: row.durationMin,
    releaseAt: row.releaseAt,
    dueAt: row.dueAt,
    isFreePreview: row.isFreePreview,
    items: parseItems(row.itemsJson),
    quizId: row.quizId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function mapCourseDetail(
  row: CourseRow,
  units: UnitRow[],
  lessons: LessonRow[],
): CourseDetail {
  let derivedCover: string | null = null;
  if (!row.coverImageUrl?.trim()) {
    const ordered = [...lessons].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
    );
    for (const lesson of ordered) {
      derivedCover = posterFromLessonItemsJson(lesson.itemsJson);
      if (derivedCover) break;
    }
  }
  return {
    ...mapCourse(row, { derivedCoverImageUrl: derivedCover }),
    units: units.map(mapUnit),
    lessons: lessons.map(mapLesson),
  };
}
