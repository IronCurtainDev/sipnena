import type { CourseDetail, CourseLesson } from "@repo/contracts";
import type {
  CourseDetailData,
  LessonType,
} from "@/features/course-detail/mock-data";

export { buildApiCourseLessonBundle } from "./course-lesson-api-bundle";

const KIND_LABELS: Record<CourseLesson["kind"], string> = {
  video: "Video lesson",
  quiz: "Checkpoint quiz",
  lab: "Interactive activity",
  reading: "Reading",
  pdf: "Worksheet PDF",
  assignment: "Assignment",
  live: "Live class",
};

function mapKindToLessonType(kind: CourseLesson["kind"]): LessonType {
  if (kind === "quiz") return "quiz";
  if (kind === "reading" || kind === "pdf") return "note";
  if (kind === "assignment" || kind === "lab") return kind;
  return "video";
}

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

function formatDurationMinutes(totalMin: number): string {
  if (totalMin <= 0) return "0m";
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

function mediumLabel(medium: "si" | "ta" | "en"): string {
  if (medium === "si") return "Sinhala Medium";
  if (medium === "ta") return "Tamil Medium";
  return "English Medium";
}

export function mapApiCourseDetail(
  course: CourseDetail,
  options: { enrolled: boolean },
): CourseDetailData {
  const units = [...course.units].sort((a, b) => a.order - b.order);
  let totalLessons = 0;
  let totalMin = 0;
  const canAccess = options.enrolled || course.isFree;

  const modules = units.map((unit, uIdx) => {
    const lessons = course.lessons
      .filter((l) => l.unitId === unit.id)
      .sort((a, b) => a.order - b.order);
    totalLessons += lessons.length;
    const unitMinutes = lessons.reduce(
      (acc, l) => acc + (l.durationMin ?? 0),
      0,
    );
    totalMin += unitMinutes;
    return {
      id: unit.id,
      number: uIdx + 1,
      locked: false,
      title: unit.title || `Unit ${uIdx + 1}`,
      meta: `${lessons.length} lessons · ${formatDurationMinutes(unitMinutes)}`,
      status: unit.status,
      lessons: lessons.map((lesson) => ({
        id: lesson.id,
        type: mapKindToLessonType(lesson.kind),
        isFreePreview: Boolean(lesson.isFreePreview),
        accessible: canAccess || Boolean(lesson.isFreePreview),
        mins: lesson.durationMin ?? 0,
        title: lesson.title,
        meta: `${KIND_LABELS[lesson.kind]} · ${lesson.durationMin ?? 0} min`,
        quizId: lesson.quizId ?? undefined,
        status: lesson.status,
      })),
    };
  });

  const teacherName = course.teacherName?.trim() || "";
  return {
    id: course.id,
    grade: String(course.grade),
    rating: "",
    reviewsCount: 0,
    duration: formatDurationMinutes(totalMin),
    lessonsTotal: totalLessons,
    studentsEnrolled: "",
    trailerLength: "",
    priceCurrent: course.isFree ? "Free" : "Paid",
    priceOriginal: "",
    discountLabel: course.isFree ? "Free" : "",
    outcomes: [],
    modules,
    instructor: {
      name: teacherName,
      initials: initialsFromName(teacherName || "SN"),
      rating: "",
      studentsTaught: "",
      yearsTeaching: "",
    },
    reviews: [],
    inclusions: [],
    title: course.title,
    description: course.description,
    subjectGradePill: `${course.subject} · Grade ${course.grade}`,
    mediumPill: mediumLabel(course.medium),
    isFree: course.isFree,
    isAssigned: course.visibility === "assigned",
    isPublic: course.visibility !== "assigned",
    coverImageUrl: course.coverImageUrl ?? undefined,
  };
}
