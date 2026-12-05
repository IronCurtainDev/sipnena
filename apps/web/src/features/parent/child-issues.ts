import {
  getCompletedLessonIds,
  getParentDeadlineNotifications,
  getStudentDeadlineItems,
  getStudentLastActiveAt,
  getStudentQuizAttempts,
  isQuizAttemptPassed,
  lessonKindLabel,
  pickLocalized,
  studentHasCourseAccess,
  type CourseStoreState,
  type StudentAccount,
} from "@/data/courses";
import { buildMistakeBankFromStore } from "@/features/progress/progress-from-store";
import type { MistakeBankQuestion } from "@/features/progress/mock-data";

export type ParentIssueCategory =
  "overdue" | "due-soon" | "quiz" | "reminder" | "activity";

export type ParentIssueSeverity = "high" | "medium";

export interface ParentStudentIssue {
  id: string;
  studentId: string;
  studentName: string;
  category: ParentIssueCategory;
  severity: ParentIssueSeverity;
  title: string;
  detail: string;
  meta: string;
  courseTitle?: string;
}

export interface ParentChildIssuesReport {
  issues: ParentStudentIssue[];
  mistakes: Array<
    MistakeBankQuestion & { studentId: string; studentName: string }
  >;
  counts: {
    total: number;
    overdue: number;
    dueSoon: number;
    quiz: number;
    reminder: number;
    activity: number;
  };
}

export function buildParentIssuesReport(
  store: CourseStoreState,
  children: StudentAccount[],
  nowMs = Date.now(),
): ParentChildIssuesReport {
  const issues: ParentStudentIssue[] = [];
  const mistakes: ParentChildIssuesReport["mistakes"] = [];

  for (const child of children) {
    const deadlines = getStudentDeadlineItems(store, child.id, nowMs);
    for (const item of deadlines) {
      if (item.status === "overdue") {
        issues.push({
          id: `issue-overdue:${child.id}:${item.lessonId}`,
          studentId: child.id,
          studentName: child.name,
          category: "overdue",
          severity: "high",
          title: `Missed deadline: ${item.lessonTitle}`,
          detail: `Did not complete this ${lessonKindLabel(item.lessonKind)} in ${item.courseTitle} before ${item.dueAt?.slice(0, 10)}.`,
          meta: `Due ${item.dueAt?.slice(0, 10) ?? ""}`,
          courseTitle: item.courseTitle,
        });
      } else if (item.status === "due-soon") {
        issues.push({
          id: `issue-soon:${child.id}:${item.lessonId}`,
          studentId: child.id,
          studentName: child.name,
          category: "due-soon",
          severity: "medium",
          title: `Due soon: ${item.lessonTitle}`,
          detail: `This ${lessonKindLabel(item.lessonKind)} in ${item.courseTitle} is due by ${item.dueAt?.slice(0, 10)}.`,
          meta: `Due ${item.dueAt?.slice(0, 10) ?? ""}`,
          courseTitle: item.courseTitle,
        });
      }
    }

    const attempts = getStudentQuizAttempts(store, child.id);
    attempts.forEach((att, idx) => {
      const quiz = store.quizzes.find((q) => q.id === att.quizId);
      if (isQuizAttemptPassed(att, quiz)) return;
      const title = quiz ? pickLocalized(quiz.title) : att.quizId;
      const pct = att.total > 0 ? Math.round((att.score / att.total) * 100) : 0;
      issues.push({
        id: `issue-quiz:${child.id}:${att.quizId}:${idx}`,
        studentId: child.id,
        studentName: child.name,
        category: "quiz",
        severity: "high",
        title: `Low quiz score: ${title}`,
        detail: `${child.name} scored ${att.score}/${att.total} (${pct}%) and needs revision on this topic.`,
        meta: att.at.slice(0, 10),
      });
    });

    for (const m of buildMistakeBankFromStore(store, child.id)) {
      mistakes.push({ ...m, studentId: child.id, studentName: child.name });
    }

    const teacherReminders = getParentDeadlineNotifications(
      store,
      [child.id],
      nowMs,
    ).filter((n) => n.source === "teacher");
    for (const rem of teacherReminders) {
      issues.push({
        id: `issue-rem:${rem.id}`,
        studentId: child.id,
        studentName: child.name,
        category: "reminder",
        severity: "medium",
        title: rem.title,
        detail: rem.message,
        meta: rem.createdAt.slice(0, 10),
      });
    }

    const enrolledPublished = store.courses.filter(
      (c) =>
        c.status === "published" &&
        studentHasCourseAccess(store, c.id, child.id),
    );
    if (enrolledPublished.length > 0) {
      const completed = getCompletedLessonIds(store, child.id).length;
      const lastActive = getStudentLastActiveAt(store, child.id);
      const inactiveDays = lastActive
        ? Math.floor((nowMs - Date.parse(lastActive)) / 86_400_000)
        : null;
      if (completed === 0 && attempts.length === 0) {
        issues.push({
          id: `issue-inactive:${child.id}`,
          studentId: child.id,
          studentName: child.name,
          category: "activity",
          severity: "medium",
          title: `No study activity started yet`,
          detail: `${child.name} is enrolled in ${enrolledPublished.length} course${enrolledPublished.length === 1 ? "" : "s"} but has not completed any lessons or quizzes yet.`,
          meta: "Activity check",
        });
      } else if (inactiveDays !== null && inactiveDays >= 7) {
        issues.push({
          id: `issue-stale:${child.id}`,
          studentId: child.id,
          studentName: child.name,
          category: "activity",
          severity: "medium",
          title: `Inactive for ${inactiveDays} days`,
          detail: `Last recorded study activity for ${child.name} was on ${lastActive?.slice(0, 10)}.`,
          meta: `${inactiveDays}d inactive`,
        });
      }
    }
  }

  const severityRank = { high: 0, medium: 1 } as const;
  const catRank: Record<ParentIssueCategory, number> = {
    overdue: 0,
    quiz: 1,
    reminder: 2,
    "due-soon": 3,
    activity: 4,
  };
  issues.sort(
    (a, b) =>
      severityRank[a.severity] - severityRank[b.severity] ||
      catRank[a.category] - catRank[b.category],
  );

  return {
    issues,
    mistakes,
    counts: {
      total: issues.length,
      overdue: issues.filter((i) => i.category === "overdue").length,
      dueSoon: issues.filter((i) => i.category === "due-soon").length,
      quiz: issues.filter((i) => i.category === "quiz").length,
      reminder: issues.filter((i) => i.category === "reminder").length,
      activity: issues.filter((i) => i.category === "activity").length,
    },
  };
}
