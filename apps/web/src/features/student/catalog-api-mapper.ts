import type { CourseCatalogItem } from "@repo/contracts";
import { CATALOG_EXTRA_COPY } from "@/features/courses/catalog-copy";
import type { CourseItem } from "@/features/courses/mock-data";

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

export function mapCatalogItemToCourseItem(
  course: CourseCatalogItem,
  idx: number,
  signedIn: boolean,
): CourseItem {
  const extra = CATALOG_EXTRA_COPY;
  const teacher = course.teacherName?.trim() || "";
  const mediumBadgeKey =
    course.medium === "si"
      ? "mediumSinhala"
      : course.medium === "ta"
        ? "mediumTamil"
        : "mediumEnglish";
  const hasAccess = course.enrolled;
  const requestStatus = course.accessRequestStatus;

  return {
    id: course.id,
    key: "dynamic",
    grade: String(course.grade),
    medium: course.medium,
    isFree: course.isFree,
    price:
      course.isFree || course.priceLkr == null
        ? null
        : `LKR ${course.priceLkr.toLocaleString("en-LK")}`,
    videosCount: 0,
    lessonsCount: 0,
    unitsCount: 0,
    hours: course.hoursLabel ?? "—",
    rating: "",
    reviews: 0,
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
    title: course.title,
    subject: course.subject,
    audience: course.audience,
    desc: course.description,
    unitLabel: `${course.subject} · ${extra.termWord(course.term)}`,
    mediumLabel: extra.mediumShort[course.medium],
    mediumDesktopLabel: extra.mediumNames[course.medium],
    isAssigned: course.visibility === "assigned",
    isPublic: course.visibility !== "assigned",
    hasAccess,
    requestStatus,
    studentSignedIn: signedIn,
    progressPercent: 0,
    coverImageUrl: course.coverImageUrl ?? undefined,
    searchBlob: [
      course.title,
      course.subject,
      course.teacherName,
      course.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  };
}
