import type {
  CourseDetail,
  CourseLesson,
  CourseProgress,
} from "@repo/contracts";
import type { Item } from "@/data/courses";
import type {
  CourseDetailData,
  LessonType,
} from "@/features/course-detail/mock-data";
import type {
  AuthoredLessonView,
  CourseLessonBundle,
  LessonFileItem,
} from "@/features/video-lesson/course-lesson-model";
import type {
  LessonPlaylistItem,
  PlaylistSection,
} from "@/features/video-lesson/types";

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

function asItems(raw: CourseLesson["items"]): Item[] {
  return raw.filter((item): item is Item => {
    if (!item || typeof item !== "object" || !("type" in item)) return false;
    return typeof (item as { type: unknown }).type === "string";
  });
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

function buildAuthoredLesson(lesson: CourseLesson): AuthoredLessonView {
  const items = asItems(lesson.items);
  const textItem = items.find((it) => it.type === "text");
  const formulaItem = items.find((it) => it.type === "formula");
  const teacherNoteItem = items.find((it) => it.type === "teacherNote");
  const videoItem = items.find((it) => it.type === "video");
  const assignItem = items.find((it) => it.type === "assignment");
  const ruleItems = items
    .filter((it) => it.type === "rule")
    .map((it) => ({ title: it.title, body: it.body }));
  const noteItems = items
    .filter((it) => it.type === "note")
    .map((it) => ({ title: it.title, body: it.body }));
  const files: LessonFileItem[] = items
    .filter((it) => it.type === "file")
    .map((it) => ({
      id: it.id,
      title: it.title || it.fileName,
      meta: it.fileName,
      url: it.url || undefined,
      fileName: it.fileName,
    }));

  const viewKind: AuthoredLessonView["kind"] =
    lesson.kind === "quiz"
      ? "quiz"
      : lesson.kind === "lab"
        ? "lab"
        : lesson.kind === "assignment"
          ? "assignment"
          : "video";

  return {
    kind: viewKind,
    title: lesson.title,
    labPrompt: textItem?.type === "text" ? textItem.body : "",
    overviewTitle:
      textItem?.type === "text"
        ? textItem.heading || lesson.title
        : lesson.title,
    overviewBody: textItem?.type === "text" ? textItem.body : "",
    formula: formulaItem?.type === "formula" ? formulaItem.latexOrText : "",
    educatorNote:
      teacherNoteItem?.type === "teacherNote" ? teacherNoteItem.body : "",
    rules: ruleItems,
    revisionNotes: noteItems,
    files,
    questions: lesson.kind === "quiz" ? [] : null,
    quizTitle: lesson.title,
    quizId: lesson.quizId ?? undefined,
    assignment:
      assignItem?.type === "assignment"
        ? {
            instructions: assignItem.instructions,
            dueAt: assignItem.dueAt ?? lesson.dueAt ?? undefined,
            maxScore: assignItem.maxScore ?? 10,
            submissionMode: assignItem.submissionMode,
            attachmentName: assignItem.attachmentName,
            attachmentUrl: assignItem.attachmentUrl,
          }
        : undefined,
    dueAt: lesson.dueAt ?? undefined,
    videoItem: videoItem?.type === "video" ? videoItem : undefined,
    status: lesson.status,
  };
}

export function buildApiCourseLessonBundle(
  course: CourseDetail,
  progress: CourseProgress[],
): CourseLessonBundle {
  const completedSet = new Set(
    progress
      .filter((row) => row.status === "completed")
      .map((row) => row.lessonId),
  );
  const units = [...course.units].sort((a, b) => a.order - b.order);
  const byId: Record<string, AuthoredLessonView> = {};
  const sidebarFiles: LessonFileItem[] = [];
  let number = 1;

  const playlist: PlaylistSection[] = units.map((unit, uIdx) => {
    const lessons = course.lessons
      .filter((l) => l.unitId === unit.id)
      .sort((a, b) => a.order - b.order);
    return {
      id: unit.id,
      titleKey: unit.title || `Unit ${uIdx + 1}`,
      statusBadgeKey: unit.title || `Unit ${uIdx + 1}`,
      statusColor: "blue" as const,
      status: unit.status,
      totalDuration: String(lessons.length),
      lessons: lessons.map((lesson) => {
        const view = buildAuthoredLesson(lesson);
        byId[lesson.id] = view;
        sidebarFiles.push(...view.files);
        const item: LessonPlaylistItem = {
          id: lesson.id,
          number: number++,
          titleKey: lesson.title,
          duration: `${lesson.durationMin ?? 12} min`,
          typeKey: lesson.kind,
          iconType: lesson.kind,
          isCompleted: completedSet.has(lesson.id),
          status: lesson.status,
        };
        return item;
      }),
    };
  });

  return {
    playlist,
    byId,
    sidebarFiles,
    sidebarQuizzes: [],
    firstId: playlist.flatMap((s) => s.lessons)[0]?.id ?? null,
    resolvedCourseId: course.id,
  };
}
