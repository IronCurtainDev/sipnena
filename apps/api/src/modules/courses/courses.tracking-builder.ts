import {
  computeWatchedPercent,
  parseWatchRangesJson,
  uniqueWatchedSeconds,
  type TrackedAssignmentItem,
  type TrackedLessonItem,
  type TrackedQuizAttempt,
} from "@repo/contracts";
import type {
  courseLesson,
  courseQuiz,
  courseUnit,
} from "../../db/schema/courses";
import type {
  courseAssignmentSubmission,
  courseProgress,
} from "../../db/schema/courses-ops";
import { nowIso } from "./courses.guards";
import { parseQuizAttemptsJson } from "./courses.tracing";

type LessonRow = typeof courseLesson.$inferSelect;
type UnitRow = typeof courseUnit.$inferSelect;
type QuizRow = typeof courseQuiz.$inferSelect;
type ProgressRow = typeof courseProgress.$inferSelect;
type SubmissionRow = typeof courseAssignmentSubmission.$inferSelect;

const DUE_SOON_MS = 72 * 60 * 60 * 1000;

function assignmentMaxScore(lesson: LessonRow): number {
  try {
    const items = JSON.parse(lesson.itemsJson) as Array<
      Record<string, unknown>
    >;
    if (Array.isArray(items)) {
      const assign = items.find((it) => it?.type === "assignment");
      if (
        assign &&
        typeof assign.maxScore === "number" &&
        assign.maxScore > 0
      ) {
        return Math.round(assign.maxScore);
      }
    }
  } catch {
    /* ignore malformed items */
  }
  return 100;
}

export function computeAssignmentTracking(options: {
  dueAt: string | null;
  submission: SubmissionRow | undefined;
  nowMs: number;
}): {
  status: TrackedAssignmentItem["status"];
  isLate: boolean;
  isOverdue: boolean;
  isDueSoon: boolean;
} {
  const dueMs = options.dueAt ? Date.parse(options.dueAt) : Number.NaN;
  const hasValidDue = Number.isFinite(dueMs);
  if (options.submission) {
    const subMs = Date.parse(options.submission.submittedAt);
    const isLate = hasValidDue && Number.isFinite(subMs) && subMs > dueMs;
    return {
      status: options.submission.gradedAt ? "graded" : "submitted",
      isLate,
      isOverdue: false,
      isDueSoon: false,
    };
  }
  if (!hasValidDue) {
    return {
      status: "not-submitted",
      isLate: false,
      isOverdue: false,
      isDueSoon: false,
    };
  }
  if (dueMs < options.nowMs) {
    return {
      status: "overdue",
      isLate: false,
      isOverdue: true,
      isDueSoon: false,
    };
  }
  if (dueMs - options.nowMs <= DUE_SOON_MS) {
    return {
      status: "due-soon",
      isLate: false,
      isOverdue: false,
      isDueSoon: true,
    };
  }
  return {
    status: "upcoming",
    isLate: false,
    isOverdue: false,
    isDueSoon: false,
  };
}

export function buildTrackedCourseBreakdown(options: {
  courseId: string;
  courseTitle: string;
  units: UnitRow[];
  lessons: LessonRow[];
  quizzesById: Map<string, QuizRow>;
  progressByLesson: Map<string, ProgressRow>;
  submissionByLesson: Map<string, SubmissionRow>;
  nowMs: number;
}) {
  const unitById = new Map(options.units.map((u) => [u.id, u]));
  const unitOrder = new Map(options.units.map((u) => [u.id, u.sortOrder]));
  const orderedLessons = [...options.lessons].sort((a, b) => {
    const uDiff =
      (unitOrder.get(a.unitId) ?? 0) - (unitOrder.get(b.unitId) ?? 0);
    return uDiff !== 0 ? uDiff : a.sortOrder - b.sortOrder;
  });

  const trackedLessons: TrackedLessonItem[] = [];
  const quizAttempts: TrackedQuizAttempt[] = [];
  const assignments: TrackedAssignmentItem[] = [];
  let completedLessons = 0;
  let inProgressLessons = 0;
  let totalWatchedSec = 0;
  let overdueCount = 0;
  let dueSoonCount = 0;
  let lastActivityAt: string | null = null;
  const bumpActivity = (iso: string | null | undefined) => {
    if (!iso) return;
    if (!lastActivityAt || iso > lastActivityAt) lastActivityAt = iso;
  };

  for (const lesson of orderedLessons) {
    const prog = options.progressByLesson.get(lesson.id);
    const sub = options.submissionByLesson.get(lesson.id);
    const status = (prog?.status ??
      "not-started") as TrackedLessonItem["status"];
    if (status === "completed") completedLessons += 1;
    else if (status === "in-progress") inProgressLessons += 1;
    const watchedSec = prog?.watchedSec ?? 0;
    const effectiveDur =
      prog?.videoDurationSec ??
      (lesson.durationMin && lesson.durationMin > 0
        ? lesson.durationMin * 60
        : null);
    const watchedPercent = computeWatchedPercent(
      uniqueWatchedSeconds(
        parseWatchRangesJson(prog?.watchedRangesJson, effectiveDur),
        effectiveDur,
      ),
      effectiveDur,
    );
    totalWatchedSec += watchedSec;
    bumpActivity(prog?.updatedAt);
    bumpActivity(sub?.submittedAt);

    const parsedAttempts = prog
      ? parseQuizAttemptsJson(prog.quizAttemptsJson)
      : [];
    const quizMeta = lesson.quizId
      ? options.quizzesById.get(lesson.quizId)
      : undefined;
    const passMark = quizMeta?.passMark ?? 50;
    let bestScore: number | null = null;
    let bestTotal: number | null = null;
    let bestPassed: boolean | null = null;

    for (const att of parsedAttempts) {
      const attQuiz =
        (att.quizId ? options.quizzesById.get(att.quizId) : undefined) ??
        quizMeta;
      const effPass = attQuiz?.passMark ?? passMark;
      const pct = att.total > 0 ? Math.round((att.score / att.total) * 100) : 0;
      const isPassed = pct >= effPass;
      if (bestScore === null || att.score > bestScore) {
        bestScore = att.score;
        bestTotal = att.total;
        bestPassed = isPassed;
      }
      quizAttempts.push({
        courseId: options.courseId,
        courseTitle: options.courseTitle,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        quizId: att.quizId || lesson.quizId || lesson.id,
        quizTitle: attQuiz?.title ?? lesson.title,
        score: att.score,
        total: att.total,
        percent: pct,
        passMark: effPass,
        isPassed,
        attemptedAt: att.at || prog?.updatedAt || nowIso(),
        results: att.results,
      });
    }

    let submissionStatus: TrackedAssignmentItem["status"] | null = null;
    if (lesson.kind === "assignment" || sub) {
      const dueAt = lesson.dueAt ?? null;
      const tracking = computeAssignmentTracking({
        dueAt,
        submission: sub,
        nowMs: options.nowMs,
      });
      submissionStatus = tracking.status;
      if (tracking.isOverdue) overdueCount += 1;
      if (tracking.isDueSoon) dueSoonCount += 1;
      assignments.push({
        courseId: options.courseId,
        courseTitle: options.courseTitle,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        dueAt,
        status: tracking.status,
        submissionId: sub?.id ?? null,
        text: sub?.textBody ?? null,
        photoLabel: sub?.photoLabel ?? null,
        fileId: sub?.fileId ?? null,
        submittedAt: sub?.submittedAt ?? null,
        isLate: tracking.isLate,
        score: sub?.score ?? null,
        maxScore: sub?.maxScore ?? assignmentMaxScore(lesson),
        teacherComment: sub?.teacherComment ?? null,
        gradedAt: sub?.gradedAt ?? null,
      });
    } else if (lesson.dueAt && status !== "completed") {
      const dueMs = Date.parse(lesson.dueAt);
      if (Number.isFinite(dueMs)) {
        if (dueMs < options.nowMs) overdueCount += 1;
        else if (dueMs - options.nowMs <= DUE_SOON_MS) dueSoonCount += 1;
      }
    }

    trackedLessons.push({
      lessonId: lesson.id,
      unitId: lesson.unitId,
      unitTitle: unitById.get(lesson.unitId)?.title ?? "Unit",
      title: lesson.title,
      kind: lesson.kind as TrackedLessonItem["kind"],
      order: lesson.sortOrder,
      durationMin: lesson.durationMin,
      dueAt: lesson.dueAt,
      status,
      watchedSec,
      watchedPercent,
      lastPositionSec: prog?.lastPositionSec ?? 0,
      viewCount: prog?.viewCount ?? 0,
      firstStartedAt: prog?.firstStartedAt ?? null,
      completedAt: prog?.completedAt ?? null,
      updatedAt: prog?.updatedAt ?? null,
      studentNotes: prog?.studentNotes ?? null,
      quizAttemptsCount: parsedAttempts.length,
      bestQuizScore: bestScore,
      bestQuizTotal: bestTotal,
      bestQuizPassed: bestPassed,
      submissionStatus,
      submissionScore: sub?.score ?? null,
      submissionMaxScore: sub?.maxScore ?? null,
    });
  }

  return {
    trackedLessons,
    quizAttempts,
    assignments,
    completedLessons,
    inProgressLessons,
    totalWatchedSec,
    overdueCount,
    dueSoonCount,
    lastActivityAt,
  };
}
