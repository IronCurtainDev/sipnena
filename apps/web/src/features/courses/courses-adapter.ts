import {
  getCourseProgressPercent,
  getLessonsForCourse,
  getStudentCourseRequestStatus,
  getUnitsForCourse,
  isCourseAssignedToStudent,
  isCourseVisibleToStudent,
  pickLocalized,
  resolveActiveStudentId,
  studentCanAccessCourse,
  type CourseStoreState,
} from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import type { CourseItem } from "./mock-data";

export { CATALOG_EXTRA_COPY };

function initialsFromName(name: string): string {
  const parts = name
    .replace(/^(Ms\.|Mr\.|Dr\.)\s*/i, "")
    .trim()
    .split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "SN";
}

export function buildCatalogCourses(
  state: CourseStoreState,
  lang: AppLanguage,
): CourseItem[] {
  const extra = CATALOG_EXTRA_COPY[lang];
  const studentId = resolveActiveStudentId(state.activeStudentId);
  return state.courses
    .filter(
      (c) =>
        c.status === "published" &&
        isCourseVisibleToStudent(state, c.id, studentId),
    )
    .map((course, idx) => {
      const units = getUnitsForCourse(state, course.id, {
        includeDrafts: false,
      });
      const lessons = getLessonsForCourse(state, course.id, {
        includeDrafts: false,
      });
      const videosCount = lessons.filter((l) => l.kind === "video").length;
      const totalMin = lessons.reduce(
        (sum, l) => sum + (l.durationMin ?? 0),
        0,
      );
      const computedHours =
        totalMin > 0
          ? Math.max(0.5, Math.round((totalMin / 60) * 10) / 10).toFixed(1)
          : (course.hoursLabel ?? "0");
      const progress = getCourseProgressPercent(state, studentId, course.id);
      const isAssigned = isCourseAssignedToStudent(state, course.id, studentId);
      const hasAccess = studentCanAccessCourse(state, course.id, studentId);
      const requestStatus = studentId
        ? getStudentCourseRequestStatus(state, course.id, studentId)
        : null;
      const mediumBadgeKey =
        course.medium === "si"
          ? "mediumSinhala"
          : course.medium === "ta"
            ? "mediumTamil"
            : "mediumEnglish";
      const teacher = course.teacherName?.trim() || "";

      return {
        id: course.id,
        key: "dynamic",
        grade: String(course.grade),
        medium: course.medium,
        isFree: true,
        price: null,
        videosCount: videosCount || lessons.length,
        lessonsCount: lessons.length,
        unitsCount: units.length,
        hours: computedHours,
        rating: course.rating ?? "",
        reviews: course.reviewsCount ?? 0,
        teacher,
        teacherInitials: initialsFromName(teacher || "SN"),
        avatarClass: "bg-[var(--sn-sage)] text-[var(--sn-text-main)]",
        unitKey: "unit_wavesOptics",
        mediumBadgeKey,
        popularRank: hasAccess
          ? idx
          : requestStatus === "pending"
            ? idx + 5
            : idx + 10,
        title: pickLocalized(course.title, lang),
        desc: pickLocalized(course.description, lang),
        unitLabel: `${course.subject} · ${extra.termWord(course.term)}`,
        mediumLabel: extra.mediumShort[course.medium],
        mediumDesktopLabel: extra.mediumNames[course.medium],
        isAssigned,
        isPublic: course.visibility !== "assigned",
        hasAccess,
        requestStatus,
        studentSignedIn: Boolean(studentId),
        progressPercent: progress.percent,
        coverImageUrl: course.coverImageUrl,
        searchBlob: [
          course.title.en,
          course.title.si,
          course.title.ta,
          course.subject,
          course.teacherName,
          course.description.en,
          course.description.si,
          course.description.ta,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      };
    });
}
