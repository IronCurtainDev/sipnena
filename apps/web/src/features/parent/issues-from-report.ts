import type { ParentChildReport } from "@repo/contracts";
import type {
  ParentChildIssuesReport,
  ParentStudentIssue,
} from "./child-issues";

export function buildIssuesFromApiReports(
  reports: ParentChildReport[],
): ParentChildIssuesReport {
  const issues: ParentStudentIssue[] = [];
  const mistakes: ParentChildIssuesReport["mistakes"] = [];

  for (const report of reports) {
    const studentId = report.student.studentUserId;
    const studentName = report.student.name;

    for (const assignment of report.assignments) {
      if (assignment.status === "overdue") {
        issues.push({
          id: `overdue-${studentId}-${assignment.lessonId}`,
          studentId,
          studentName,
          category: "overdue",
          severity: "high",
          title: assignment.lessonTitle,
          detail: `${assignment.courseTitle} · Assignment past due without a submission.`,
          meta: assignment.dueAt
            ? `Due ${assignment.dueAt.slice(0, 10)}`
            : "Overdue",
          courseTitle: assignment.courseTitle,
        });
      } else if (assignment.status === "due-soon") {
        issues.push({
          id: `due-soon-${studentId}-${assignment.lessonId}`,
          studentId,
          studentName,
          category: "due-soon",
          severity: "medium",
          title: assignment.lessonTitle,
          detail: `${assignment.courseTitle} · Assignment is due soon and not yet submitted.`,
          meta: assignment.dueAt
            ? `Due ${assignment.dueAt.slice(0, 10)}`
            : "Due soon",
          courseTitle: assignment.courseTitle,
        });
      }
    }

    for (const att of report.quizAttempts) {
      if (!att.isPassed) {
        issues.push({
          id: `quiz-${studentId}-${att.quizId}-${att.attemptedAt}`,
          studentId,
          studentName,
          category: "quiz",
          severity: "high",
          title: att.quizTitle,
          detail: `${att.courseTitle} · Scored ${att.score}/${att.total} (${att.percent}%), below pass mark (${att.passMark}%).`,
          meta: att.attemptedAt.slice(0, 10),
          courseTitle: att.courseTitle,
        });
      }
      for (const r of att.results) {
        if (r.isCorrect) continue;
        const opts = r.options.slice(0, 4);
        while (opts.length < 4) opts.push("");
        mistakes.push({
          id: r.questionId,
          subject: att.courseTitle,
          source: att.quizTitle,
          prompt: r.prompt,
          wrongAnswer: r.options[r.selected] ?? "",
          options: opts as [string, string, string, string],
          correctIndex: r.correctIndex,
          explanation: r.explanation,
          studentId,
          studentName,
        });
      }
    }

    for (const course of report.courses) {
      if (course.completedLessons === 0 && course.totalWatchedSec === 0) {
        issues.push({
          id: `activity-${studentId}-${course.courseId}`,
          studentId,
          studentName,
          category: "activity",
          severity: "medium",
          title: `No lessons started in ${course.title}`,
          detail: `${course.totalPublishedLessons} lessons available. Encourage starting the first lesson.`,
          meta: `Enrolled ${course.enrolledAt.slice(0, 10)}`,
          courseTitle: course.title,
        });
      }
    }
  }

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
