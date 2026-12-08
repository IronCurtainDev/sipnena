import {
  computeWatchedPercent,
  uniqueWatchedSeconds,
  type CourseAssignmentSubmission,
  type CourseDetail,
  type CourseLesson,
  type CourseProgress,
} from "@repo/contracts";
import type { Item } from "@/data/courses";
import type {
  AuthoredLessonView,
  CourseLessonBundle,
  LessonFileItem,
} from "@/features/video-lesson/course-lesson-model";
import type {
  LessonPlaylistItem,
  PlaylistSection,
} from "@/features/video-lesson/types";

function asItems(raw: CourseLesson["items"]): Item[] {
  return raw.filter((item): item is Item => {
    if (!item || typeof item !== "object" || !("type" in item)) return false;
    return typeof (item as { type: unknown }).type === "string";
  });
}

function parseQuizAttempts(
  raw: Record<string, unknown>[],
): Array<{ score: number; total: number; at: string }> {
  const attempts: Array<{ score: number; total: number; at: string }> = [];
  for (const item of raw) {
    if (typeof item.score !== "number") continue;
    attempts.push({
      score: item.score,
      total: typeof item.total === "number" ? item.total : item.score,
      at: typeof item.at === "string" ? item.at : "",
    });
  }
  return attempts;
}

function buildAuthoredLesson(
  lesson: CourseLesson,
  unitTitle: string,
  progress?: CourseProgress,
): AuthoredLessonView {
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
    .map((it) => {
      const sizeKb = "sizeKb" in it ? it.sizeKb : undefined;
      const sizeLabel =
        typeof sizeKb === "number" && sizeKb > 0
          ? sizeKb >= 1024
            ? `${(sizeKb / 1024).toFixed(1)} MB`
            : `${sizeKb} KB`
          : null;
      return {
        id: it.id,
        title: it.title || it.fileName,
        meta: sizeLabel ? `PDF · ${sizeLabel}` : it.fileName || "PDF",
        url: it.url || undefined,
        fileName: it.fileName,
      };
    });

  const viewKind: AuthoredLessonView["kind"] =
    lesson.kind === "quiz"
      ? "quiz"
      : lesson.kind === "lab"
        ? "lab"
        : lesson.kind === "assignment"
          ? "assignment"
          : lesson.kind === "reading" || lesson.kind === "pdf"
            ? "reading"
            : "video";

  const effectiveDurSec =
    progress?.videoDurationSec ??
    (lesson.durationMin && lesson.durationMin > 0
      ? lesson.durationMin * 60
      : null);
  const watchedRanges = progress?.watchedRanges ?? [];
  const watchedPercent =
    progress?.watchedPercent && progress.watchedPercent > 0
      ? progress.watchedPercent
      : computeWatchedPercent(
          uniqueWatchedSeconds(watchedRanges, effectiveDurSec),
          effectiveDurSec,
        );

  return {
    kind: viewKind,
    lessonKind: lesson.kind,
    unitTitle,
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
    quizAttempts: progress ? parseQuizAttempts(progress.quizAttempts) : [],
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
    durationMin: lesson.durationMin,
    videoDurationSec: progress?.videoDurationSec ?? null,
    watchedRanges,
    watchedPercent,
    watchedSec: progress?.watchedSec ?? 0,
    lastPositionSec: progress?.lastPositionSec ?? 0,
    viewCount: progress?.viewCount ?? 0,
    studentNotes: progress?.studentNotes ?? null,
    progressStatus: progress?.status ?? "not-started",
    videoItem: videoItem?.type === "video" ? videoItem : undefined,
    status: lesson.status,
  };
}

export function buildApiCourseLessonBundle(
  course: CourseDetail,
  progress: CourseProgress[],
  submissions: CourseAssignmentSubmission[] = [],
): CourseLessonBundle {
  const progressByLesson = new Map(progress.map((row) => [row.lessonId, row]));
  const submissionByLesson = new Map(
    submissions.map((row) => [row.lessonId, row]),
  );
  const units = [...course.units].sort((a, b) => a.order - b.order);
  const byId: Record<string, AuthoredLessonView> = {};
  const sidebarFiles: LessonFileItem[] = [];
  const sidebarQuizzes: CourseLessonBundle["sidebarQuizzes"] = [];
  let number = 1;
  let totalWatchedSec = 0;

  for (const row of progress) totalWatchedSec += row.watchedSec ?? 0;

  const playlist: PlaylistSection[] = units.map((unit, uIdx) => {
    const unitTitle = unit.title || `Unit ${uIdx + 1}`;
    const lessons = course.lessons
      .filter((l) => l.unitId === unit.id)
      .sort((a, b) => a.order - b.order);
    return {
      id: unit.id,
      titleKey: unitTitle,
      statusBadgeKey: unitTitle,
      statusColor: "blue" as const,
      status: unit.status,
      totalDuration: String(lessons.length),
      lessons: lessons.map((lesson) => {
        const prog = progressByLesson.get(lesson.id);
        const sub = submissionByLesson.get(lesson.id);
        const view = buildAuthoredLesson(lesson, unitTitle, prog);
        byId[lesson.id] = view;
        sidebarFiles.push(...view.files);

        const latestQuiz = view.quizAttempts?.[0];
        const quizScoreLabel = latestQuiz
          ? `${latestQuiz.score}/${latestQuiz.total}`
          : undefined;
        const submissionLabel = sub
          ? sub.gradedAt && sub.score !== null
            ? `Graded ${sub.score}/${sub.maxScore}`
            : "Submitted"
          : undefined;

        if (lesson.kind === "quiz") {
          sidebarQuizzes.push({
            id: lesson.id,
            title: lesson.title,
            questionCount: 0,
            metaLabel: latestQuiz
              ? `Latest ${latestQuiz.score}/${latestQuiz.total} · ${view.quizAttempts?.length ?? 1} attempt${(view.quizAttempts?.length ?? 1) === 1 ? "" : "s"}`
              : lesson.durationMin
                ? `${lesson.durationMin} min quiz`
                : "Checkpoint quiz",
          });
        }

        const item: LessonPlaylistItem = {
          id: lesson.id,
          number: number++,
          titleKey: lesson.title,
          duration: `${lesson.durationMin ?? 10} min`,
          durationMin: lesson.durationMin,
          typeKey: lesson.kind,
          iconType: lesson.kind,
          isCompleted: prog?.status === "completed",
          isInProgress: prog?.status === "in-progress",
          watchedSec: prog?.watchedSec ?? 0,
          watchedPercent: view.watchedPercent ?? 0,
          dueAt: lesson.dueAt,
          quizScoreLabel,
          submissionLabel,
          status: lesson.status,
        };
        return item;
      }),
    };
  });

  return {
    courseTitle: course.title,
    courseSubject: course.subject,
    courseGrade: course.grade,
    coverImageUrl: course.coverImageUrl ?? undefined,
    teacherName: course.teacherName ?? undefined,
    totalWatchedSec,
    playlist,
    byId,
    sidebarFiles,
    sidebarQuizzes,
    firstId: playlist.flatMap((s) => s.lessons)[0]?.id ?? null,
    resolvedCourseId: course.id,
  };
}
