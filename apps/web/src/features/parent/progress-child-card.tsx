import { Link } from "@tanstack/react-router";
import { BookOpen, CheckCircle2, FileCheck2, TrendingUp } from "lucide-react";
import {
  getAssignmentItem,
  getCompletedLessonIds,
  getLessonsForCourse,
  isSubmittedLate,
  lessonKindLabel,
  pickLocalized,
  studentHasCourseAccess,
  type CourseStoreState,
  type StudentAccount,
} from "@/data/courses";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { buildQuizHistoryFromStore } from "@/features/progress/progress-from-store";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import { getParentChildStats, resolveLessonTitle } from "./child-stats";

export function ParentChildProgressCard({
  store,
  child,
}: {
  store: CourseStoreState;
  child: StudentAccount;
}) {
  const stats = getParentChildStats(store, child.id);
  const quizHistory = buildQuizHistoryFromStore(store, child.id);
  const submissions = store.submissions.filter((s) => s.studentId === child.id);
  const completedSet = new Set(getCompletedLessonIds(store, child.id));
  const courses = store.courses.filter(
    (c) =>
      c.status === "published" && studentHasCourseAccess(store, c.id, child.id),
  );

  return (
    <article className="space-y-5 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sn-border)] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--sn-primary)] text-base font-bold text-white">
            {child.avatarInitials}
          </div>
          <div>
            <Link
              to="/parent/child/$studentId"
              params={{ studentId: child.id }}
              className="text-lg font-extrabold text-[var(--sn-text-main)] hover:underline"
            >
              {child.name}
            </Link>
            <p className="text-xs font-semibold text-[var(--sn-text-secondary)]">
              {formatGrade("en", child.grade)} · {stats.enrolledCourses} courses
              · {stats.lessonsCompleted} completed lessons ·{" "}
              {stats.quizAttempts} quiz attempts
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {stats.overdueCount > 0 ? (
            <Link
              to="/parent/child/$studentId/issues"
              params={{ studentId: child.id }}
              className="inline-flex min-h-10 items-center rounded-full bg-rose-100 px-3 text-xs font-bold text-rose-900 hover:bg-rose-200"
            >
              {stats.overdueCount} overdue →
            </Link>
          ) : null}
          <Link
            to="/parent/child/$studentId"
            params={{ studentId: child.id }}
            className="inline-flex min-h-10 items-center rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
          >
            Overview
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-[var(--sn-text-main)]">
            <BookOpen className="h-4 w-4 text-[var(--sn-primary)]" />
            <span>Courses &amp; Lessons</span>
          </h3>
          {courses.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-4 text-sm text-[var(--sn-text-secondary)]">
              No published courses assigned yet.
            </p>
          ) : (
            <div className="space-y-3">
              {courses.map((course) => {
                const lessons = getLessonsForCourse(store, course.id, {
                  includeDrafts: false,
                });
                const done = lessons.filter((l) =>
                  completedSet.has(l.id),
                ).length;
                const pct =
                  lessons.length > 0
                    ? Math.round((done / lessons.length) * 100)
                    : 0;
                return (
                  <div
                    key={course.id}
                    className="space-y-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm font-bold">
                      <span>{pickLocalized(course.title)}</span>
                      <span className="text-xs text-[var(--sn-primary)]">
                        {done}/{lessons.length} ({pct}%)
                      </span>
                    </div>
                    <ProgressBar
                      value={pct}
                      label={pickLocalized(course.title)}
                    />
                    <ul className="space-y-1 pt-1">
                      {lessons.map((l) => {
                        const isDone = completedSet.has(l.id);
                        return (
                          <li
                            key={l.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-[var(--sn-text-main)]">
                              <CheckCircle2
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isDone ? "text-emerald-600" : "text-slate-300"
                                }`}
                              />
                              <span className="truncate">
                                {pickLocalized(l.title)}
                              </span>
                            </span>
                            <span className="shrink-0 text-[var(--sn-text-muted)]">
                              {lessonKindLabel(l.kind)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[var(--sn-text-main)]">
              <TrendingUp className="h-4 w-4 text-[var(--sn-primary)]" />
              <span>Quiz History ({quizHistory.length})</span>
            </h3>
            {quizHistory.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-4 text-sm text-[var(--sn-text-secondary)]">
                No quizzes attempted yet.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {quizHistory.map((q) => (
                  <li
                    key={q.id}
                    className="space-y-1.5 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-bold text-[var(--sn-text-main)]">
                        {q.title}
                      </span>
                      <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
                        {q.score} ({q.pct}%) · {q.trend}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--sn-text-muted)]">
                      {formatSubject("en", q.subject)} · {q.date}
                    </p>
                    <ProgressBar value={q.pct} label={q.title} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[var(--sn-text-main)]">
              <FileCheck2 className="h-4 w-4 text-[var(--sn-primary)]" />
              <span>Assignments ({submissions.length})</span>
            </h3>
            {submissions.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-4 text-sm text-[var(--sn-text-secondary)]">
                No assignment submissions yet.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {submissions.map((sub) => {
                  const lesson = store.lessons.find(
                    (l) => l.id === sub.lessonId,
                  );
                  const assign = lesson ? getAssignmentItem(lesson) : undefined;
                  const late = isSubmittedLate(
                    sub.submittedAt,
                    lesson?.dueAt ?? assign?.dueAt,
                  );
                  return (
                    <li
                      key={sub.id}
                      className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-3.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[var(--sn-text-main)]">
                          {resolveLessonTitle(store, sub.lessonId)}
                        </span>
                        <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
                          {sub.score !== undefined
                            ? `${sub.score}/${sub.maxScore}`
                            : "Submitted"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--sn-text-muted)]">
                        Submitted {sub.submittedAt.slice(0, 10)} ·{" "}
                        {late ? "Late" : "On time"}
                      </p>
                      {sub.teacherComment ? (
                        <p className="mt-1.5 text-xs font-semibold text-[var(--sn-text-secondary)]">
                          Teacher feedback: {sub.teacherComment}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
