import type { UpdateCourseRequest } from "@repo/contracts";
import { pickLocalized, type Course } from "@/data/courses";
import { updateCourseLesson } from "./api-courses-curriculum";

export function coursePatchToRequest(
  patch: Partial<Course>,
): UpdateCourseRequest {
  const input: UpdateCourseRequest = {};
  if (patch.title !== undefined) {
    input.title =
      typeof patch.title === "string"
        ? patch.title
        : pickLocalized(patch.title);
  }
  if (patch.description !== undefined) {
    input.description =
      typeof patch.description === "string"
        ? patch.description
        : pickLocalized(patch.description);
  }
  if (patch.subject !== undefined) input.subject = patch.subject;
  if (patch.grade !== undefined) input.grade = patch.grade;
  if (patch.medium !== undefined) input.medium = patch.medium;
  if (patch.term !== undefined) input.term = patch.term;
  if (patch.visibility !== undefined) input.visibility = patch.visibility;
  if (patch.isFree !== undefined) input.isFree = patch.isFree;
  if (patch.priceLkr !== undefined) input.priceLkr = patch.priceLkr;
  if (patch.status !== undefined) input.status = patch.status;
  if (patch.releaseAt !== undefined) input.releaseAt = patch.releaseAt ?? null;
  if (patch.coverImageUrl !== undefined) {
    input.coverImageUrl = patch.coverImageUrl ?? null;
  }
  if (patch.syllabusRef !== undefined)
    input.syllabusRef = patch.syllabusRef ?? null;
  if (patch.hoursLabel !== undefined)
    input.hoursLabel = patch.hoursLabel ?? null;
  if (patch.audience !== undefined) input.audience = patch.audience;
  return input;
}

export async function reorderLessonsInUnit(
  courseId: string,
  orderedIds: string[],
) {
  await Promise.all(
    orderedIds.map((lessonId, order) =>
      updateCourseLesson(courseId, lessonId, { order }),
    ),
  );
}
