import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Activity,
  BookOpen,
  ClipboardCheck,
  Clock,
  FileCheck2,
  MessageCircle,
  X,
} from "lucide-react";
import {
  formatDateTime,
  formatShortDate,
  formatStudyDuration,
} from "@/features/learning-tracking/format-tracking";
import {
  TrackedActivityPanel,
  TrackedDoubtsPanel,
} from "@/features/learning-tracking/tracked-activity-panel";
import { TrackedAssignmentsPanel } from "@/features/learning-tracking/tracked-assignments-panel";
import { TrackedLessonsPanel } from "@/features/learning-tracking/tracked-lessons-panel";
import { TrackedQuizzesPanel } from "@/features/learning-tracking/tracked-quizzes-panel";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import {
  getCourseStudentDetail,
  gradeCourseSubmission,
} from "./api-courses-learning";
import { teacherKeys } from "./teacher-query-keys";

type DrawerTab = "lessons" | "quizzes" | "assignments" | "activity" | "doubts";

interface TeacherStudentDossierDrawerProps {
  courseId: string;
  studentUserId: string | null;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function TeacherStudentDossierDrawer({
  courseId,
  studentUserId,
  onClose,
  onToast,
}: TeacherStudentDossierDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>("lessons");

  const detailQuery = useQuery({
    queryKey: teacherKeys.studentDetail(courseId, studentUserId ?? ""),
    queryFn: () => getCourseStudentDetail(courseId, studentUserId!),
    enabled: Boolean(studentUserId),
  });

  const gradeMutation = useMutation({
    mutationFn: ({
      submissionId,
      score,
      teacherComment,
    }: {
      submissionId: string;
      score: number;
      teacherComment: string;
    }) =>
      gradeCourseSubmission(courseId, submissionId, {
        score,
        teacherComment,
      }),
  });

  if (!studentUserId) return null;

  const detail = detailQuery.data;
  const student = detail?.student;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-dossier-title"
      data-testid="teacher-student-dossier"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-3xl flex-col bg-[var(--nl-page-bg)] shadow-2xl">
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--nl-border)] bg-[var(--nl-surface)] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--nl-primary)] text-sm font-black text-white">
              {student?.avatarInitials ?? "ST"}
            </span>
            <div className="min-w-0">
              <h2
                id="teacher-dossier-title"
                className="truncate text-lg font-extrabold text-[var(--nl-text-main)]"
              >
                {student?.studentName ?? "Loading student…"}
              </h2>
              {student ? (
                <p className="truncate text-xs text-[var(--nl-text-secondary)]">
                  {student.studentEmail}
                  {student.grade
                    ? ` · ${formatGrade("en", student.grade)}`
                    : ""}
                  {student.medium
                    ? ` · ${formatMedium("en", student.medium)}`
                    : ""}
                  {" · Enrolled "}
                  {formatShortDate(student.enrolledAt)}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student report"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] hover:bg-[var(--nl-cream)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="sn-scroll-pane min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          {detailQuery.isPending ? (
            <p className="text-sm text-[var(--nl-text-secondary)]">
              Loading full student trace…
            </p>
          ) : detailQuery.isError || !detail || !student ? (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-900">
              Could not load student details.
            </p>
          ) : (
            <>
              <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatChip
                  label="Completion"
                  value={`${student.completionPercent}%`}
                  sub={`${student.completedLessons}/${student.totalLessons} lessons`}
                />
                <StatChip
                  label="Watch time"
                  value={formatStudyDuration(student.totalWatchedSec)}
                  sub={`Last: ${formatDateTime(student.lastActivityAt)}`}
                />
                <StatChip
                  label="Quiz average"
                  value={
                    student.averageQuizPercent !== null
                      ? `${student.averageQuizPercent}%`
                      : "—"
                  }
                  sub={`${student.quizPassedCount}/${student.quizAttemptsCount} passed`}
                />
                <StatChip
                  label="Assignments"
                  value={`${student.assignmentsSubmitted}/${student.assignmentsTotal}`}
                  sub={`${student.assignmentsGraded} graded · ${student.overdueCount} overdue`}
                />
              </section>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["lessons", `Lessons (${detail.lessons.length})`, BookOpen],
                    [
                      "quizzes",
                      `Quizzes (${detail.quizAttempts.length})`,
                      ClipboardCheck,
                    ],
                    [
                      "assignments",
                      `Assignments (${detail.assignments.length})`,
                      FileCheck2,
                    ],
                    [
                      "activity",
                      `Timeline (${detail.activity.length})`,
                      Activity,
                    ],
                    [
                      "doubts",
                      `Questions (${detail.doubts.length})`,
                      MessageCircle,
                    ],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
                      tab === id
                        ? "bg-[var(--nl-primary)] text-white"
                        : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {tab === "lessons" ? (
                <TrackedLessonsPanel lessons={detail.lessons} />
              ) : null}

              {tab === "quizzes" ? (
                <TrackedQuizzesPanel attempts={detail.quizAttempts} />
              ) : null}

              {tab === "assignments" ? (
                <TrackedAssignmentsPanel
                  assignments={detail.assignments}
                  onGrade={async (submissionId, score, teacherComment) => {
                    await gradeMutation.mutateAsync({
                      submissionId,
                      score,
                      teacherComment,
                    });
                    onToast("Assignment grade saved.");
                  }}
                />
              ) : null}

              {tab === "activity" ? (
                <TrackedActivityPanel activity={detail.activity} />
              ) : null}

              {tab === "doubts" ? (
                <TrackedDoubtsPanel doubts={detail.doubts} />
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatChip({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-3.5">
      <p className="flex items-center gap-1 text-xs font-bold text-[var(--nl-text-secondary)]">
        <Clock className="h-3.5 w-3.5 text-[var(--nl-primary)]" aria-hidden />
        <span>{label}</span>
      </p>
      <p className="mt-1.5 text-xl font-black tabular-nums text-[var(--nl-text-main)]">
        {value}
      </p>
      <p className="mt-0.5 truncate text-xs text-[var(--nl-text-muted)]">
        {sub}
      </p>
    </div>
  );
}
