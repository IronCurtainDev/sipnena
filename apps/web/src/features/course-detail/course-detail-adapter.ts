import {
  getCourseById,
  getLessonsForUnit,
  getUnitsForCourse,
  isCourseAssignedToStudent,
  pickLocalized,
  resolveActiveStudentId,
  studentCanAccessCourse,
  type CourseStoreState,
  type ItemKind,
} from "@/data/courses";
import type { CourseDetailData, LessonType } from "./mock-data";

const KIND_LABELS: Record<ItemKind, string> = {
  video: "Video lesson",
  quiz: "Checkpoint quiz",
  lab: "Interactive activity",
  reading: "Reading",
  pdf: "Worksheet PDF",
  assignment: "Assignment",
  live: "Live class",
};

function mapKindToLessonType(kind: ItemKind): LessonType {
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

/** Build detail view from localStorage store only — no mock catalog merge. */
export function buildCourseDetailFromStore(
  state: CourseStoreState,
  rawCourseId: string | undefined,
  options?: { includeDrafts?: boolean },
): CourseDetailData | null {
  const course = getCourseById(state, rawCourseId);
  if (!course) return null;

  const includeDrafts = options?.includeDrafts ?? false;
  const units = getUnitsForCourse(state, course.id, { includeDrafts });
  const unitWord = "Unit";
  const lessonWord = "lessons";
  const minWord = "min";
  const freeLabel = "Free";

  let totalLessons = 0;
  let totalMin = 0;
  const studentId = resolveActiveStudentId(state.activeStudentId);
  const isAssigned = isCourseAssignedToStudent(state, course.id, studentId);
  const canAccess = studentCanAccessCourse(state, course.id, studentId);

  const modules = units.map((unit, uIdx) => {
    const lessons = getLessonsForUnit(state, unit.id, { includeDrafts });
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
      title: pickLocalized(unit.title, undefined, `${unitWord} ${uIdx + 1}`),
      meta: `${lessons.length} ${lessonWord} · ${formatDurationMinutes(unitMinutes)}`,
      status: unit.status,
      lessons: lessons.map((lesson) => {
        const isFreePreview = Boolean(lesson.isFreePreview);
        return {
          id: lesson.id,
          type: mapKindToLessonType(lesson.kind),
          isFreePreview,
          accessible: canAccess,
          mins: lesson.durationMin ?? 0,
          title: pickLocalized(lesson.title),
          meta: `${KIND_LABELS[lesson.kind]} · ${lesson.durationMin ?? 0} ${minWord}`,
          quizId: lesson.quizId,
          status: lesson.status,
        };
      }),
    };
  });

  const teacherName = course.teacherName?.trim() || "";
  const priceCurrent = freeLabel;

  return {
    id: course.id,
    grade: String(course.grade),
    rating: course.rating ?? "",
    reviewsCount: course.reviewsCount ?? 0,
    duration: formatDurationMinutes(totalMin),
    lessonsTotal: totalLessons,
    studentsEnrolled: "",
    trailerLength: "",
    priceCurrent,
    priceOriginal: "",
    discountLabel: freeLabel,
    outcomes: [],
    modules,
    instructor: {
      name: teacherName,
      initials: initialsFromName(teacherName || "SN"),
      rating: course.rating ?? "",
      studentsTaught: "",
      yearsTeaching: "",
    },
    reviews: [],
    inclusions: [],
    title: pickLocalized(course.title),
    description: pickLocalized(course.description),
    subjectGradePill: `${course.subject} · Grade ${course.grade}`,
    mediumPill: mediumLabel(course.medium),
    isFree: true,
    isAssigned,
    isPublic: course.visibility !== "assigned",
    coverImageUrl: course.coverImageUrl,
  };
}
