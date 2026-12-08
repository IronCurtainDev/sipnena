import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileCheck2,
  PenLine,
  TrendingUp,
} from "lucide-react";
import type { ReactNode } from "react";
import { useMemo } from "react";
import {
  getAssignmentItem,
  getStudentQuizAttempts,
  isQuizAttemptPassed,
  isSubmittedLate,
  pickLocalized,
  useCoursesStore,
  type AssignmentSubmission,
  type CourseStoreState,
} from "@/data/courses";
import { teacherSessionsToTimetable } from "@/features/live-schedule/sessions-from-store";
import { DAY_LABELS } from "@/features/live-schedule/strings";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { formatSubject } from "@/lib/i18n-common";
import { usePrototypeState } from "@/lib/prototype-state";
import type { ParentChildStats } from "./child-stats";
import { resolveLessonTitle } from "./child-stats";
import type { ParentCopy } from "./strings";

export function ParentChildStatRow({
  stats,
  copy,
}: {
  stats: ParentChildStats;
  copy: ParentCopy;
}) {
  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        icon={<BookOpen className="h-5 w-5 text-[var(--nl-primary)]" />}
        label={copy.enrolledCourses}
        value={stats.enrolledCourses}
      />
      <StatCard
        icon={<CheckCircle2 className="h-5 w-5 text-emerald-700" />}
        label={copy.lessonsCompleted}
        value={stats.lessonsCompleted}
        valueClassName="text-emerald-700"
      />
      <StatCard
        icon={<PenLine className="h-5 w-5 text-[var(--nl-primary)]" />}
        label={copy.quizAttempts}
        value={stats.quizAttempts}
      />
      <StatCard
        icon={
          <AlertTriangle
            className={`h-5 w-5 ${stats.overdueCount > 0 ? "text-rose-700" : "text-emerald-700"}`}
          />
        }
        label="Overdue Tasks"
        value={stats.overdueCount}
        valueClassName={
          stats.overdueCount > 0 ? "text-rose-700" : "text-emerald-700"
        }
      />
    </section>
  );
}

export function ParentChildQuizPanel({
  store,
  studentId,
  submissions,
  copy,
  onViewProgress,
}: {
  store: CourseStoreState;
  studentId: string;
  submissions: AssignmentSubmission[];
  copy: ParentCopy;
  onViewProgress: () => void;
}) {
  const attempts = getStudentQuizAttempts(store, studentId)
    .slice()
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <section className="space-y-6 lg:col-span-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
            <TrendingUp className="h-5 w-5" aria-hidden />
            {copy.recentQuizScores}
          </h3>
          <button
            type="button"
            onClick={onViewProgress}
            className="text-sm font-bold text-[var(--nl-primary)] hover:underline"
          >
            {copy.viewProgress}
          </button>
        </div>
        {attempts.length === 0 ? (
          <p className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 text-sm text-[var(--nl-text-secondary)]">
            {copy.noQuizzes}
          </p>
        ) : (
          <div className="space-y-3">
            {attempts.map((att, idx) => {
              const quiz = store.quizzes.find((q) => q.id === att.quizId);
              const title = quiz ? pickLocalized(quiz.title) : att.quizId;
              const pct =
                att.total > 0 ? Math.round((att.score / att.total) * 100) : 0;
              const passed = isQuizAttemptPassed(att, quiz);
              return (
                <div
                  key={`${att.quizId}-${att.at}-${idx}`}
                  className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 shadow-xs"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[var(--nl-text-main)]">
                        {title}
                      </span>
                      <p className="text-xs text-[var(--nl-text-muted)]">
                        {att.at.slice(0, 10)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          passed
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-amber-100 text-amber-950"
                        }`}
                      >
                        {passed ? "Passed" : "Needs practice"}
                      </span>
                      <span className="rounded-full bg-[var(--nl-olive)] px-3 py-1 text-sm font-bold text-[var(--nl-text-main)]">
                        {att.score}/{att.total}
                      </span>
                    </div>
                  </div>
                  <ProgressBar value={pct} label={title} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
          <FileCheck2 className="h-5 w-5" aria-hidden />
          <span>Assignment Submissions</span>
        </h3>
        {submissions.length === 0 ? (
          <p className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 text-sm text-[var(--nl-text-secondary)]">
            No assignment submissions yet for this child.
          </p>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => {
              const lesson = store.lessons.find((l) => l.id === sub.lessonId);
              const assignItem = lesson ? getAssignmentItem(lesson) : undefined;
              const title = resolveLessonTitle(store, sub.lessonId);
              const late = isSubmittedLate(
                sub.submittedAt,
                lesson?.dueAt ?? assignItem?.dueAt,
              );
              const pct =
                sub.score !== undefined && sub.maxScore > 0
                  ? Math.round((sub.score / sub.maxScore) * 100)
                  : null;
              return (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 shadow-xs"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[var(--nl-text-main)]">
                        {title}
                      </span>
                      <p className="text-xs text-[var(--nl-text-muted)]">
                        Submitted {sub.submittedAt.slice(0, 10)}
                        {late ? " · Late" : " · On time"}
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--nl-olive)] px-3 py-1 text-sm font-bold text-[var(--nl-text-main)]">
                      {sub.score !== undefined
                        ? `${sub.score}/${sub.maxScore}`
                        : copy.submittedLabel}
                    </span>
                  </div>
                  {pct !== null ? (
                    <ProgressBar value={pct} label={title} />
                  ) : null}
                  {sub.teacherComment ? (
                    <p className="mt-2 text-xs font-semibold text-[var(--nl-text-secondary)]">
                      Teacher comment: {sub.teacherComment}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function ParentChildTimetablePanel({ copy }: { copy: ParentCopy }) {
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const upcoming = useMemo(
    () =>
      teacherSessionsToTimetable(state.teacherLiveSessions, store).slice(0, 3),
    [state.teacherLiveSessions, store],
  );

  return (
    <aside className="lg:col-span-4">
      <div className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
            <Calendar className="h-5 w-5" aria-hidden />
            {copy.timetableHeading}
          </h3>
          <Link
            to="/parent/schedule"
            className="text-xs font-bold text-[var(--nl-primary)] hover:underline"
          >
            {copy.fullTimetableLink}
          </Link>
        </div>
        <div className="space-y-3">
          {upcoming.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface-muted)] p-3 text-sm text-[var(--nl-text-secondary)]">
              {copy.noUpcomingClasses}
            </p>
          ) : (
            upcoming.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--nl-surface-muted)] p-3"
              >
                <span className="text-sm font-bold text-[var(--nl-text-main)]">
                  {DAY_LABELS[slot.day]} · {slot.time}
                </span>
                <span className="truncate text-sm text-[var(--nl-text-secondary)]">
                  {formatSubject("en", slot.subject)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}

function StatCard({
  icon,
  label,
  value,
  valueClassName = "text-[var(--nl-text-main)]",
}: {
  icon: ReactNode;
  label: string;
  value: number;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xs">
      <div className="flex items-center gap-2 text-sm font-bold text-[var(--nl-text-secondary)]">
        {icon}
        <span>{label}</span>
      </div>
      <p className={`mt-3 text-3xl font-black ${valueClassName}`}>{value}</p>
    </div>
  );
}
