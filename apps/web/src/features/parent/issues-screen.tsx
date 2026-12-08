import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BellRing,
  CalendarClock,
  CheckCircle2,
} from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useOptionalRouteParam } from "@/lib/route-params";
import type { ParentIssueCategory } from "./child-issues";
import { buildIssuesFromApiReports } from "./issues-from-report";
import {
  ParentChildFilterBar,
  ParentQuizMistakesPanel,
  ParentUnlinkedChildNotice,
} from "./issues-panels";
import { mapParentChildToStudent } from "./parent-api-mappers";
import { useParentChildrenReports, useParentMe } from "./use-parent-api";

const CATEGORY_META: Record<
  ParentIssueCategory,
  { label: string; badgeCls: string }
> = {
  overdue: { label: "Missed deadline", badgeCls: "bg-rose-100 text-rose-900" },
  "due-soon": { label: "Due soon", badgeCls: "bg-amber-100 text-amber-950" },
  quiz: { label: "Low quiz score", badgeCls: "bg-rose-100 text-rose-900" },
  reminder: { label: "Teacher reminder", badgeCls: "bg-sky-100 text-sky-900" },
  activity: { label: "Low activity", badgeCls: "bg-slate-200 text-slate-800" },
};

export function ParentIssuesScreen() {
  const routeStudentId = useOptionalRouteParam("studentId");
  const me = useParentMe();
  const linked = me.data?.children ?? [];
  const [pickedChild, setPickedChild] = useState<string>("all");
  const [catFilter, setCatFilter] = useState<"all" | ParentIssueCategory>(
    "all",
  );

  const activeChildId = routeStudentId ?? pickedChild;
  const scopedIds =
    activeChildId === "all"
      ? linked.map((row) => row.studentUserId)
      : linked
          .filter((row) => row.studentUserId === activeChildId)
          .map((row) => row.studentUserId);
  const scopedChild = routeStudentId
    ? linked.find((row) => row.studentUserId === routeStudentId)
    : undefined;

  const reportQueries = useParentChildrenReports(scopedIds);
  const isLoading =
    me.isPending || reportQueries.some((query) => query.isPending);
  const report = useMemo(
    () =>
      buildIssuesFromApiReports(
        reportQueries
          .map((q) => q.data)
          .filter((item): item is NonNullable<typeof item> => Boolean(item)),
      ),
    [reportQueries],
  );

  if (routeStudentId && !me.isPending && !scopedChild) {
    return (
      <NenaLokaPortalShell
        title="Student Issues & Alerts"
        roleOverride="parent"
      >
        <ParentUnlinkedChildNotice />
      </NenaLokaPortalShell>
    );
  }

  const visibleIssues =
    catFilter === "all"
      ? report.issues
      : report.issues.filter((i) => i.category === catFilter);

  return (
    <NenaLokaPortalShell
      title={
        scopedChild
          ? `${scopedChild.name} · Issues & Alerts`
          : "Student Issues & Alerts"
      }
      roleOverride="parent"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {routeStudentId ? (
            <Link
              to="/parent/child/$studentId"
              params={{ studentId: routeStudentId }}
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-text-main)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              <span>Back to child report</span>
            </Link>
          ) : (
            <>
              <h2 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
                Student Issues &amp; Alerts
              </h2>
              <p className="mt-0.5 text-sm text-[var(--nl-text-secondary)]">
                Live alerts for missed deadlines, low quiz scores, wrong
                answers, and unstarted courses.
              </p>
            </>
          )}
        </div>
        <Link
          to={routeStudentId ? "/parent/child/$studentId" : "/parent/progress"}
          params={routeStudentId ? { studentId: routeStudentId } : undefined}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--nl-primary-hover)]"
        >
          <BarChart3 className="h-4 w-4" aria-hidden />
          <span>View full progress</span>
        </Link>
      </div>

      {!routeStudentId ? (
        <ParentChildFilterBar
          childrenList={linked.map(mapParentChildToStudent)}
          activeId={activeChildId}
          onChange={setPickedChild}
        />
      ) : null}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="Total alerts"
          value={report.counts.total}
          tone={report.counts.total > 0 ? "text-rose-800" : "text-emerald-700"}
        />
        <SummaryCard
          label="Missed deadlines"
          value={report.counts.overdue}
          tone={
            report.counts.overdue > 0 ? "text-rose-800" : "text-emerald-700"
          }
        />
        <SummaryCard
          label="Low quiz scores"
          value={report.counts.quiz}
          tone={report.counts.quiz > 0 ? "text-amber-900" : "text-emerald-700"}
        />
        <SummaryCard
          label="Missed quiz questions"
          value={report.mistakes.length}
          tone="text-[var(--nl-primary)]"
        />
      </section>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", `All (${report.counts.total})`],
            ["overdue", `Missed deadlines (${report.counts.overdue})`],
            ["due-soon", `Due soon (${report.counts.dueSoon})`],
            ["quiz", `Low quizzes (${report.counts.quiz})`],
            ["activity", `Activity (${report.counts.activity})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setCatFilter(id)}
            className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${
              catFilter === id
                ? "bg-[var(--nl-primary)] text-white"
                : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-secondary)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <section
        data-testid="parent-issues-list"
        className="space-y-3"
        aria-label="Issues list"
      >
        {isLoading ? (
          <p className="text-sm text-[var(--nl-text-secondary)]">
            Loading alerts…
          </p>
        ) : visibleIssues.length === 0 ? (
          <div className="flex items-center gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-700" />
            <div>
              <p className="text-base font-extrabold">
                No issues found in this view
              </p>
              <p className="text-sm text-emerald-900/80">
                Everything is on track with no missed deadlines or low quiz
                alerts.
              </p>
            </div>
          </div>
        ) : (
          visibleIssues.map((issue) => {
            const meta = CATEGORY_META[issue.category];
            const Icon =
              issue.category === "reminder"
                ? BellRing
                : issue.category === "due-soon"
                  ? CalendarClock
                  : AlertTriangle;
            return (
              <article
                key={issue.id}
                className={`flex flex-wrap items-start justify-between gap-3 rounded-3xl border p-4 shadow-xs ${
                  issue.severity === "high"
                    ? "border-rose-200 bg-rose-50/50"
                    : "border-[var(--nl-border)] bg-[var(--nl-surface)]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      issue.severity === "high"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-[var(--nl-olive)] text-[var(--nl-primary)]"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[var(--nl-text-main)]">
                        {issue.title}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.badgeCls}`}
                      >
                        {meta.label}
                      </span>
                      <Link
                        to="/parent/child/$studentId"
                        params={{ studentId: issue.studentId }}
                        className="rounded-full bg-[var(--nl-surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-primary)] hover:underline"
                      >
                        {issue.studentName}
                      </Link>
                    </div>
                    <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
                      {issue.detail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-bold text-[var(--nl-text-muted)]">
                  {issue.meta}
                </span>
              </article>
            );
          })
        )}
      </section>

      <ParentQuizMistakesPanel mistakes={report.mistakes} />
    </NenaLokaPortalShell>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 shadow-xs">
      <p className="text-xs font-bold text-[var(--nl-text-secondary)]">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-black tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}
