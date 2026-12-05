import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BellRing,
  CalendarClock,
  CheckCircle2,
} from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { DEFAULT_ACTIVE_GUARDIAN_ID } from "@/data/parent-guardian-links";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { usePrototypeState } from "@/lib/prototype-state";
import { useOptionalRouteParam } from "@/lib/route-params";
import {
  buildParentIssuesReport,
  type ParentIssueCategory,
} from "./child-issues";
import { resolveGuardianChildren } from "./child-stats";
import {
  ParentChildFilterBar,
  ParentQuizMistakesPanel,
  ParentUnlinkedChildNotice,
} from "./issues-panels";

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
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const guardianId = state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID;
  const linked = resolveGuardianChildren(
    store,
    state.parentGuardianLinks,
    guardianId,
  );
  const [pickedChild, setPickedChild] = useState<string>("all");
  const [catFilter, setCatFilter] = useState<"all" | ParentIssueCategory>(
    "all",
  );

  const activeChildId = routeStudentId ?? pickedChild;
  const scopedChildren =
    activeChildId === "all"
      ? linked.map((r) => r.child)
      : linked.filter((r) => r.child.id === activeChildId).map((r) => r.child);
  const scopedChild = routeStudentId
    ? linked.find((r) => r.child.id === routeStudentId)?.child
    : undefined;

  if (routeStudentId && !scopedChild) {
    return (
      <SipNenaPortalShell title="Student Issues & Alerts" roleOverride="parent">
        <ParentUnlinkedChildNotice />
      </SipNenaPortalShell>
    );
  }

  const report = buildParentIssuesReport(store, scopedChildren);
  const visibleIssues =
    catFilter === "all"
      ? report.issues
      : report.issues.filter((i) => i.category === catFilter);

  return (
    <SipNenaPortalShell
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
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-text-main)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              <span>Back to child overview</span>
            </Link>
          ) : (
            <>
              <h2 className="text-2xl font-extrabold text-[var(--sn-text-main)]">
                Student Issues &amp; Alerts
              </h2>
              <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
                Track missed deadlines, low quiz scores, wrong answers, teacher
                reminders, and study gaps in one place.
              </p>
            </>
          )}
        </div>
        <Link
          to={
            routeStudentId
              ? "/parent/child/$studentId/progress"
              : "/parent/progress"
          }
          params={routeStudentId ? { studentId: routeStudentId } : undefined}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)]"
        >
          <BarChart3 className="h-4 w-4" aria-hidden />
          <span>View full progress →</span>
        </Link>
      </div>

      {!routeStudentId ? (
        <ParentChildFilterBar
          childrenList={linked.map((r) => r.child)}
          activeId={activeChildId}
          onChange={setPickedChild}
        />
      ) : null}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="Total issues"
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
          label="Teacher reminders"
          value={report.counts.reminder}
          tone="text-[var(--sn-primary)]"
        />
      </section>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", `All (${report.counts.total})`],
            ["overdue", `Missed deadlines (${report.counts.overdue})`],
            ["due-soon", `Due soon (${report.counts.dueSoon})`],
            ["quiz", `Low quizzes (${report.counts.quiz})`],
            ["reminder", `Teacher reminders (${report.counts.reminder})`],
            ["activity", `Activity (${report.counts.activity})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setCatFilter(id)}
            className={`min-h-10 rounded-full px-3.5 text-xs font-bold ${
              catFilter === id
                ? "bg-[var(--sn-primary)] text-white"
                : "border border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-secondary)]"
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
        {visibleIssues.length === 0 ? (
          <div className="flex items-center gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-700" />
            <div>
              <p className="text-base font-extrabold">
                No issues found in this view
              </p>
              <p className="text-sm text-emerald-900/80">
                Everything is on track with no missed deadlines or alerts.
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
                    : "border-[var(--sn-border)] bg-[var(--sn-surface)]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      issue.severity === "high"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-[var(--sn-olive)] text-[var(--sn-primary)]"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[var(--sn-text-main)]">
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
                        className="rounded-full bg-[var(--sn-surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)] hover:underline"
                      >
                        {issue.studentName}
                      </Link>
                    </div>
                    <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
                      {issue.detail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-bold text-[var(--sn-text-muted)]">
                  {issue.meta}
                </span>
              </article>
            );
          })
        )}
      </section>

      <ParentQuizMistakesPanel mistakes={report.mistakes} />
    </SipNenaPortalShell>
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
    <div className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 shadow-xs">
      <p className="text-xs font-bold text-[var(--sn-text-secondary)]">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-black ${tone}`}>{value}</p>
    </div>
  );
}
