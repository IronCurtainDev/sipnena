import { AlertTriangle } from "lucide-react";
import {
  getCourseProgressPercent,
  getStudentLastActiveAt,
  getStudentQuizAttempts,
  type Course,
  type CourseStoreState,
  type StudentAccount,
} from "@/data/courses";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import { CourseAccessCell } from "./course-access-cell";

interface StudentDirectoryRowProps {
  lang: AppLanguage;
  store: CourseStoreState;
  student: StudentAccount;
  scopedCourse: Course;
  pendingCourseIds?: Set<string>;
  onSelectStudent: (studentId: string) => void;
  onToast: (msg: string) => void;
}

function daysSince(iso: string | undefined): number {
  if (!iso) return 999;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

export function StudentDirectoryRow({
  lang,
  store,
  student,
  scopedCourse,
  pendingCourseIds,
  onSelectStudent,
  onToast,
}: StudentDirectoryRowProps) {
  const progress = getCourseProgressPercent(
    store,
    student.id,
    scopedCourse.id,
  );
  const attempts = getStudentQuizAttempts(store, student.id);
  const avgQuiz =
    attempts.length > 0
      ? Math.round(
          (attempts.reduce(
            (sum, attempt) => sum + attempt.score / Math.max(1, attempt.total),
            0,
          ) /
            attempts.length) *
            100,
        )
      : null;
  const inactiveDays = daysSince(getStudentLastActiveAt(store, student.id));
  const atRisk = inactiveDays >= 7 || (avgQuiz !== null && avgQuiz < 50);
  const isPending = pendingCourseIds?.has(scopedCourse.id) ?? false;

  return (
    <tr className="hover:bg-[var(--sn-olive)]/30">
      <td className="py-3 pr-4">
        <button
          type="button"
          onClick={() => onSelectStudent(student.id)}
          className="min-h-11 text-left font-bold text-[var(--sn-primary)] hover:underline"
        >
          <span className="block">{student.name}</span>
          {student.email ? (
            <span className="block text-xs font-normal text-[var(--sn-text-muted)]">
              {student.email}
            </span>
          ) : null}
          <span className="block text-xs font-normal text-[var(--sn-text-muted)]">
            {formatGrade(lang, student.grade)} ·{" "}
            {formatMedium(lang, student.medium)}
          </span>
        </button>
      </td>
      <td className="py-3 pr-4">
        <span className="flex items-center gap-2">
          <span className="font-bold">{progress.percent}%</span>
          <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[var(--sn-border)] sm:block">
            <span
              className="block h-full rounded-full bg-emerald-600"
              style={{ width: `${progress.percent}%` }}
            />
          </span>
        </span>
      </td>
      <td className="py-3 pr-4">
        <CourseAccessCell
          lang={lang}
          store={store}
          studentId={student.id}
          course={scopedCourse}
          isPending={isPending}
          onToast={onToast}
        />
      </td>
      <td className="py-3">
        <div className="space-y-1">
          {atRisk ? (
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950">
              <AlertTriangle className="h-3.5 w-3.5" />
              At-risk
            </span>
          ) : (
            <span className="whitespace-nowrap rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">
              On track
            </span>
          )}
          {avgQuiz !== null ? (
            <span className="block text-[11px] font-semibold text-[var(--sn-text-muted)]">
              Quiz {avgQuiz}%
            </span>
          ) : null}
          {isPending ? (
            <span className="block text-[11px] font-bold text-amber-800">
              Pending request
            </span>
          ) : null}
        </div>
      </td>
    </tr>
  );
}
