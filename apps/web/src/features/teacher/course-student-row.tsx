import { Eye } from "lucide-react";
import type {
  TeacherCourseStudentRow,
  TeacherCourseStudentsOverview,
} from "@repo/contracts";
import {
  formatRelativeTime,
  formatStudyDuration,
} from "@/features/learning-tracking/format-tracking";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { formatGrade, formatMedium } from "@/lib/i18n-common";

export function CohortSummaryStrip({
  cohort,
}: {
  cohort: TeacherCourseStudentsOverview["cohort"];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <CohortTile label="Enrolled" value={String(cohort.enrolledCount)} />
      <CohortTile
        label="Active (7d)"
        value={String(cohort.activeLast7DaysCount)}
      />
      <CohortTile
        label="Avg progress"
        value={`${cohort.averageCompletionPercent}%`}
      />
      <CohortTile
        label="Avg quiz"
        value={
          cohort.averageQuizPercent !== null
            ? `${cohort.averageQuizPercent}%`
            : "—"
        }
      />
      <CohortTile
        label="To grade"
        value={String(cohort.pendingGradingCount)}
        highlight={cohort.pendingGradingCount > 0}
      />
      <CohortTile
        label="Overdue"
        value={String(cohort.overdueLearnersCount)}
        danger={cohort.overdueLearnersCount > 0}
      />
    </div>
  );
}

function CohortTile({
  label,
  value,
  highlight = false,
  danger = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  danger?: boolean;
}) {
  const tone = danger
    ? "text-rose-700"
    : highlight
      ? "text-amber-800"
      : "text-[var(--nl-text-main)]";
  return (
    <div className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)]/45 px-3 py-2.5">
      <p className="text-xs font-bold text-[var(--nl-text-secondary)]">
        {label}
      </p>
      <p className={`mt-1 text-xl font-black tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}

export function CourseStudentTableRow({
  row,
  isPending,
  revoking,
  onInspect,
  onRevoke,
}: {
  row: TeacherCourseStudentRow;
  isPending: boolean;
  revoking: boolean;
  onInspect: () => void;
  onRevoke: () => void;
}) {
  return (
    <tr className="border-b border-[var(--nl-border)]/60 align-middle">
      <td className="py-3 pr-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-olive)] text-xs font-extrabold text-[var(--nl-primary)]">
            {row.avatarInitials}
          </span>
          <div className="min-w-0">
            <p className="truncate font-bold text-[var(--nl-text-main)]">
              {row.studentName}
            </p>
            <p className="truncate text-xs text-[var(--nl-text-muted)]">
              {row.studentEmail}
              {row.grade ? ` · ${formatGrade("en", row.grade)}` : ""}
              {row.medium ? ` · ${formatMedium("en", row.medium)}` : ""}
            </p>
            {isPending ? (
              <span className="mt-0.5 block text-xs font-bold text-amber-800">
                Pending request
              </span>
            ) : null}
          </div>
        </div>
      </td>
      <td className="min-w-[10.5rem] py-3 pr-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold tabular-nums">
            <span className="text-[var(--nl-text-muted)]">
              {row.completedLessons}/{row.totalLessons} lessons
            </span>
            <span className="font-bold text-[var(--nl-primary)]">
              {row.completionPercent}%
            </span>
          </div>
          <ProgressBar
            value={row.completionPercent}
            label={`${row.studentName} progress`}
            heightClassName="h-2"
          />
        </div>
      </td>
      <td className="py-3 pr-4 text-xs font-bold tabular-nums text-[var(--nl-text-main)]">
        {formatStudyDuration(row.totalWatchedSec)}
      </td>
      <td className="py-3 pr-4 text-xs tabular-nums">
        {row.quizAttemptsCount > 0 ? (
          <div>
            <span className="font-bold text-[var(--nl-primary)]">
              {row.averageQuizPercent ?? 0}% avg
            </span>
            <span className="block text-[var(--nl-text-muted)]">
              {row.quizPassedCount}/{row.quizAttemptsCount} passed
            </span>
          </div>
        ) : (
          <span className="text-[var(--nl-text-muted)]">—</span>
        )}
      </td>
      <td className="py-3 pr-4 text-xs tabular-nums">
        <span className="font-bold text-[var(--nl-text-main)]">
          {row.assignmentsSubmitted}/{row.assignmentsTotal}
        </span>
        {row.overdueCount > 0 ? (
          <span className="mt-0.5 block font-bold text-rose-700">
            {row.overdueCount} overdue
          </span>
        ) : row.assignmentsSubmitted > row.assignmentsGraded ? (
          <span className="mt-0.5 block font-bold text-amber-800">
            {row.assignmentsSubmitted - row.assignmentsGraded} to grade
          </span>
        ) : null}
      </td>
      <td className="py-3 pr-4 text-xs text-[var(--nl-text-muted)]">
        {formatRelativeTime(row.lastActivityAt)}
      </td>
      <td className="py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid={`inspect-student-${row.studentUserId}`}
            onClick={onInspect}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--nl-primary)] px-3 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Inspect
          </button>
          <button
            type="button"
            disabled={revoking}
            onClick={onRevoke}
            className="inline-flex min-h-10 items-center rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700"
          >
            Revoke
          </button>
        </div>
      </td>
    </tr>
  );
}
