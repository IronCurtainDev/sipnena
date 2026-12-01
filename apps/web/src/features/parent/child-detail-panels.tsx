import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  PenLine,
  TrendingUp,
} from "lucide-react";
import type { ReactNode } from "react";
import { useMemo } from "react";
import type { AssignmentSubmission, CourseStoreState } from "@/data/courses";
import { useCoursesStore } from "@/data/courses";
import { teacherSessionsToTimetable } from "@/features/live-schedule/sessions-from-store";
import { DAY_LABELS } from "@/features/live-schedule/strings";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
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
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        icon={<BookOpen className="h-5 w-5 text-[var(--sn-primary)]" />}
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
        icon={<PenLine className="h-5 w-5 text-[var(--sn-primary)]" />}
        label={copy.quizAttempts}
        value={stats.quizAttempts}
      />
    </section>
  );
}

export function ParentChildQuizPanel({
  store,
  submissions,
  lang,
  copy,
  onViewProgress,
}: {
  store: CourseStoreState;
  submissions: AssignmentSubmission[];
  lang: AppLanguage;
  copy: ParentCopy;
  onViewProgress: () => void;
}) {
  return (
    <section className="space-y-4 lg:col-span-8">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--sn-text-main)]">
          <TrendingUp className="h-5 w-5" aria-hidden />
          {copy.recentQuizScores}
        </h3>
        <button
          type="button"
          onClick={onViewProgress}
          className="text-sm font-bold text-[var(--sn-primary)] hover:underline"
        >
          {copy.viewProgress}
        </button>
      </div>
      {submissions.length === 0 ? (
        <p className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 text-sm text-[var(--sn-text-secondary)]">
          {copy.noQuizzes}
        </p>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => {
            const title = resolveLessonTitle(store, sub.lessonId, lang);
            const pct =
              sub.score !== undefined && sub.maxScore > 0
                ? Math.round((sub.score / sub.maxScore) * 100)
                : null;
            return (
              <div
                key={sub.id}
                className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--sn-text-main)]">
                    {title}
                  </span>
                  <span className="rounded-full bg-[var(--sn-olive)] px-3 py-1 text-sm font-bold text-[var(--sn-text-main)]">
                    {sub.score !== undefined
                      ? `${sub.score}/${sub.maxScore}`
                      : copy.submittedLabel}
                  </span>
                </div>
                {pct !== null ? <ProgressBar value={pct} label={title} /> : null}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function ParentChildTimetablePanel({
  lang,
  copy,
}: {
  lang: AppLanguage;
  copy: ParentCopy;
}) {
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const upcoming = useMemo(
    () =>
      teacherSessionsToTimetable(state.teacherLiveSessions, store).slice(0, 3),
    [state.teacherLiveSessions, store],
  );

  return (
    <aside className="lg:col-span-4">
      <div className="rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--sn-text-main)]">
            <Calendar className="h-5 w-5" aria-hidden />
            {copy.timetableHeading}
          </h3>
          <Link
            to="/schedule"
            className="text-xs font-bold text-[var(--sn-primary)] hover:underline"
          >
            {copy.fullTimetableLink}
          </Link>
        </div>
        <div className="space-y-3">
          {upcoming.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-3 text-sm text-[var(--sn-text-secondary)]">
              {copy.noUpcomingClasses}
            </p>
          ) : (
            upcoming.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--sn-surface-muted)] p-3"
              >
                <span className="text-sm font-bold text-[var(--sn-text-main)]">
                  {DAY_LABELS[slot.day][lang]} · {slot.time}
                </span>
                <span className="truncate text-sm text-[var(--sn-text-secondary)]">
                  {formatSubject(lang, slot.subject)}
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
  valueClassName = "text-[var(--sn-text-main)]",
}: {
  icon: ReactNode;
  label: string;
  value: number;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs">
      <div className="flex items-center gap-2 text-sm font-bold text-[var(--sn-text-secondary)]">
        {icon}
        <span>{label}</span>
      </div>
      <p className={`mt-3 text-3xl font-black ${valueClassName}`}>{value}</p>
    </div>
  );
}
