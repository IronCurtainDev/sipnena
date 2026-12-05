import { useMemo, useState } from "react";
import { AlertTriangle, BarChart3, History } from "lucide-react";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import {
  useStudentEnrollments,
  useStudentProgress,
} from "@/features/student/use-student-courses";
import {
  ProgressHistoryPanel,
  ProgressMistakesPanel,
} from "./history-mistakes-panels";
import { PROGRESS_COPY } from "./strings";

export function ProgressAndMistakesScreen({
  defaultTab = "overview",
}: {
  defaultTab?: "overview" | "history" | "mistakes";
}) {
  const { toast, showToast } = useToastMessage();
  const copy = PROGRESS_COPY;
  const enrollments = useStudentEnrollments();
  const progress = useStudentProgress();
  const [tab, setTab] = useState<"overview" | "history" | "mistakes">(
    defaultTab,
  );
  const [retryMode] = useState(false);
  const [retryAnswers] = useState<Record<string, number>>({});
  const [retrySubmitted] = useState(false);

  const subjectProgress = useMemo(() => {
    const bySubject = new Map<string, { completed: number; tracked: number }>();
    for (const enrollment of enrollments.data?.data ?? []) {
      const courseProgress = (progress.data?.data ?? []).filter(
        (row) => row.courseId === enrollment.courseId,
      );
      const completed = courseProgress.filter(
        (row) => row.status === "completed",
      ).length;
      const tracked = courseProgress.length;
      const cur = bySubject.get(enrollment.course.subject) ?? {
        completed: 0,
        tracked: 0,
      };
      bySubject.set(enrollment.course.subject, {
        completed: cur.completed + completed,
        tracked: cur.tracked + Math.max(tracked, completed),
      });
    }
    return [...bySubject.entries()].map(([subject, counts]) => ({
      subject,
      completedUnits: counts.completed,
      totalUnits: Math.max(counts.tracked, 1),
      pct:
        counts.tracked > 0
          ? Math.round((counts.completed / counts.tracked) * 100)
          : counts.completed > 0
            ? 100
            : 0,
    }));
  }, [enrollments.data?.data, progress.data?.data]);

  return (
    <SipNenaPortalShell
      title={copy.pageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["overview", copy.tabOverview, BarChart3],
            ["history", copy.tabHistory, History],
            ["mistakes", copy.tabMistakes, AlertTriangle],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold ${
              tab === id
                ? "bg-[var(--sn-primary)] text-white"
                : "border border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)]"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" ? (
        <div className="mt-6 space-y-4">
          {subjectProgress.length === 0 ? (
            <p className="text-sm text-[var(--sn-text-secondary)]">
              Enroll in a course and complete lessons to see progress here.
            </p>
          ) : (
            subjectProgress.map((row) => (
              <div
                key={row.subject}
                className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-[var(--sn-text-main)]">
                    {row.subject}
                  </h3>
                  <span className="text-sm font-semibold text-[var(--sn-primary)]">
                    {row.pct}%
                  </span>
                </div>
                <ProgressBar
                  value={row.pct}
                  label={`${row.subject} progress`}
                />
                <p className="mt-2 text-xs text-[var(--sn-text-muted)]">
                  {row.completedUnits} lessons completed
                </p>
              </div>
            ))
          )}
        </div>
      ) : null}

      {tab === "history" ? (
        <div className="mt-6">
          <ProgressHistoryPanel copy={copy} items={[]} />
        </div>
      ) : null}

      {tab === "mistakes" ? (
        <div className="mt-6">
          <ProgressMistakesPanel
            copy={copy}
            items={[]}
            retryMode={retryMode}
            retryAnswers={retryAnswers}
            retrySubmitted={retrySubmitted}
            retryCorrect={0}
            onStartRetry={() =>
              showToast("Mistake bank needs quiz attempts from lessons.")
            }
            onSelectAnswer={() => undefined}
            onCheckRetry={() => undefined}
          />
        </div>
      ) : null}
    </SipNenaPortalShell>
  );
}
