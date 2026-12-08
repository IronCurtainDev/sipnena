import { asc, inArray } from "drizzle-orm";
import type { createDb } from "../../db/client";
import { courseLesson } from "../../db/schema/courses";
import { youtubePosterUrl } from "../../lib/youtube";

type Db = ReturnType<typeof createDb>;

/** First YouTube poster found in lesson items_json, or null. */
export function posterFromLessonItemsJson(itemsJson: string): string | null {
  try {
    const parsed = JSON.parse(itemsJson) as unknown;
    if (!Array.isArray(parsed)) return null;
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const row = item as { type?: unknown; url?: unknown };
      if (row.type !== "video" || typeof row.url !== "string") continue;
      const poster = youtubePosterUrl(row.url);
      if (poster) return poster;
    }
  } catch {
    return null;
  }
  return null;
}

/** Map courseId → YouTube poster for courses missing a stored cover. */
export async function loadDerivedCoverByCourseId(
  db: Db,
  courseIds: string[],
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (courseIds.length === 0) return result;

  const lessons = await db
    .select({
      courseId: courseLesson.courseId,
      itemsJson: courseLesson.itemsJson,
      sortOrder: courseLesson.sortOrder,
    })
    .from(courseLesson)
    .where(inArray(courseLesson.courseId, courseIds))
    .orderBy(asc(courseLesson.sortOrder), asc(courseLesson.id));

  for (const lesson of lessons) {
    if (result.has(lesson.courseId)) continue;
    const poster = posterFromLessonItemsJson(lesson.itemsJson);
    if (poster) result.set(lesson.courseId, poster);
  }
  return result;
}

export function withDerivedCoverImageUrl(
  coverImageUrl: string | null,
  derived: string | null | undefined,
): string | null {
  if (coverImageUrl?.trim()) return coverImageUrl;
  return derived?.trim() || null;
}
