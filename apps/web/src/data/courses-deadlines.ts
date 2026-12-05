import type { CourseStoreState, ItemKind, Lesson, Quiz } from "./course-types";
import { isReleasedToStudent, pickLocalized } from "./course-helpers";
import {
  enrolledStudentIdsForCourse,
  getAssignmentItem,
  getLatestSubmission,
} from "./courses-assignment-helpers";
import { studentHasCourseAccess } from "./courses-selectors";

export type DeadlineCompletionStatus =
  | "completed-on-time"
  | "completed-late"
  | "overdue"
  | "due-soon"
  | "upcoming"
  | "completed"
  | "not-started";

export interface StudentDeadlineEntry {
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  lessonKind: ItemKind;
  dueAt?: string;
  status: DeadlineCompletionStatus;
  completedAt?: string;
  scoreLabel?: string;
}

export interface CourseDeadlineRow {
  lesson: Lesson;
  dueAt: string;
  isPastDue: boolean;
  entries: StudentDeadlineEntry[];
  missingStudents: { id: string; name: string }[];
  counts: {
    onTime: number;
    late: number;
    overdue: number;
    pending: number;
    total: number;
  };
}

const DUE_SOON_MS = 48 * 3600 * 1000;

export function lessonKindLabel(kind: ItemKind): string {
  if (kind === "video") return "video lesson";
  if (kind === "quiz") return "quiz";
  if (kind === "assignment") return "assignment";
  if (kind === "pdf") return "PDF note";
  if (kind === "reading") return "reading note";
  if (kind === "lab") return "activity";
  return "lesson";
}

/** Date-only strings (YYYY-MM-DD) are treated as due at local end-of-day. */
export function parseDeadlineEndMs(dueAt: string | undefined): number | null {
  if (!dueAt) return null;
  const trimmed = dueAt.trim();
  if (!trimmed) return null;
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
      23,
      59,
      59,
      999,
    ).getTime();
  }
  const parsed = Date.parse(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isSubmittedLate(
  submittedAt: string | undefined,
  dueAt: string | undefined,
): boolean {
  const dueEndMs = parseDeadlineEndMs(dueAt);
  if (dueEndMs === null || !submittedAt) return false;
  const subMs = Date.parse(submittedAt);
  return Number.isFinite(subMs) && subMs > dueEndMs;
}

export function getLessonDueAt(
  lesson: Lesson,
  quizzes: Quiz[],
): string | undefined {
  if (lesson.dueAt?.trim()) return lesson.dueAt.trim();
  const assignItem = getAssignmentItem(lesson);
  if (assignItem?.dueAt?.trim()) return assignItem.dueAt.trim();
  if (lesson.kind === "quiz" && lesson.quizId) {
    const quiz = quizzes.find((q) => q.id === lesson.quizId);
    if (quiz?.dueAt?.trim()) return quiz.dueAt.trim();
  }
  return undefined;
}

function resolveCompletion(
  store: CourseStoreState,
  studentId: string,
  lesson: Lesson,
): { completed: boolean; completedAt?: string; scoreLabel?: string } {
  if (lesson.kind === "assignment") {
    const sub = getLatestSubmission(store, lesson.id, studentId);
    if (!sub) return { completed: false };
    const maxScore = getAssignmentItem(lesson)?.maxScore ?? sub.maxScore ?? 10;
    const scoreLabel =
      sub.gradedAt && sub.score !== undefined
        ? `${sub.score}/${maxScore}`
        : "Submitted";
    return { completed: true, completedAt: sub.submittedAt, scoreLabel };
  }

  const row = store.progress.find(
    (p) => p.studentId === studentId && p.lessonId === lesson.id,
  );
  if (lesson.kind === "quiz") {
    const attempts = store.progress
      .filter((p) => p.studentId === studentId)
      .flatMap((p) => p.quizAttempts ?? [])
      .filter((a) => lesson.quizId && a.quizId === lesson.quizId);
    if (attempts.length > 0) {
      const earliest = [...attempts].sort((a, b) =>
        a.at.localeCompare(b.at),
      )[0];
      const best = [...attempts].sort((a, b) => b.score - a.score)[0];
      return {
        completed: true,
        completedAt: earliest?.at ?? row?.completedAt,
        scoreLabel: best ? `${best.score}/${best.total}` : undefined,
      };
    }
  }

  if (row?.status === "completed") {
    return { completed: true, completedAt: row.completedAt };
  }
  return { completed: false };
}

export function getStudentLessonDeadlineStatus(
  store: CourseStoreState,
  studentId: string,
  lesson: Lesson,
  nowMs = Date.now(),
): StudentDeadlineEntry {
  const student = store.students.find((s) => s.id === studentId);
  const course = store.courses.find((c) => c.id === lesson.courseId);
  const dueAt = getLessonDueAt(lesson, store.quizzes);
  const dueEndMs = parseDeadlineEndMs(dueAt);
  const completion = resolveCompletion(store, studentId, lesson);

  let status: DeadlineCompletionStatus;
  if (completion.completed) {
    if (dueEndMs === null) {
      status = "completed";
    } else {
      status = isSubmittedLate(completion.completedAt, dueAt)
        ? "completed-late"
        : "completed-on-time";
    }
  } else if (dueEndMs === null) {
    status = "not-started";
  } else if (nowMs > dueEndMs) {
    status = "overdue";
  } else if (dueEndMs - nowMs <= DUE_SOON_MS) {
    status = "due-soon";
  } else {
    status = "upcoming";
  }

  return {
    studentId,
    studentName: student?.name ?? studentId,
    courseId: lesson.courseId,
    courseTitle: course ? pickLocalized(course.title) : lesson.courseId,
    lessonId: lesson.id,
    lessonTitle: pickLocalized(lesson.title),
    lessonKind: lesson.kind,
    dueAt,
    status,
    completedAt: completion.completedAt,
    scoreLabel: completion.scoreLabel,
  };
}

const STATUS_RANK: Record<DeadlineCompletionStatus, number> = {
  overdue: 0,
  "due-soon": 1,
  upcoming: 2,
  "not-started": 3,
  "completed-late": 4,
  "completed-on-time": 5,
  completed: 6,
};

export function getStudentDeadlineItems(
  store: CourseStoreState,
  studentId: string,
  nowMs = Date.now(),
): StudentDeadlineEntry[] {
  if (!studentId) return [];
  const accessibleCourseIds = new Set(
    store.courses
      .filter(
        (c) =>
          c.status === "published" &&
          studentHasCourseAccess(store, c.id, studentId),
      )
      .map((c) => c.id),
  );
  const items: StudentDeadlineEntry[] = [];
  for (const lesson of store.lessons) {
    if (!accessibleCourseIds.has(lesson.courseId)) continue;
    if (!isReleasedToStudent(lesson, nowMs)) continue;
    if (!getLessonDueAt(lesson, store.quizzes)) continue;
    items.push(getStudentLessonDeadlineStatus(store, studentId, lesson, nowMs));
  }
  return items.sort((a, b) => {
    const diff = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    if (diff !== 0) return diff;
    return (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999");
  });
}

export function getCourseDeadlineRows(
  store: CourseStoreState,
  courseId: string,
  nowMs = Date.now(),
): CourseDeadlineRow[] {
  const enrolledIds = enrolledStudentIdsForCourse(store, courseId);
  const rows: CourseDeadlineRow[] = [];

  for (const lesson of store.lessons) {
    if (lesson.courseId !== courseId || lesson.status !== "published") continue;
    const dueAt = getLessonDueAt(lesson, store.quizzes);
    if (!dueAt) continue;
    const dueEndMs = parseDeadlineEndMs(dueAt);
    const entries = enrolledIds.map((sid) =>
      getStudentLessonDeadlineStatus(store, sid, lesson, nowMs),
    );
    const onTime = entries.filter(
      (e) => e.status === "completed-on-time",
    ).length;
    const late = entries.filter((e) => e.status === "completed-late").length;
    const overdue = entries.filter((e) => e.status === "overdue").length;
    const pending = entries.filter(
      (e) => e.status === "due-soon" || e.status === "upcoming",
    ).length;
    const missingStudents = entries
      .filter(
        (e) =>
          e.status === "overdue" ||
          e.status === "due-soon" ||
          e.status === "upcoming",
      )
      .map((e) => ({ id: e.studentId, name: e.studentName }));

    rows.push({
      lesson,
      dueAt,
      isPastDue: dueEndMs !== null && nowMs > dueEndMs,
      entries,
      missingStudents,
      counts: { onTime, late, overdue, pending, total: entries.length },
    });
  }

  return rows.sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}
