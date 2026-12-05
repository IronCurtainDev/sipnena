import { Link } from "@tanstack/react-router";
import { AlertTriangle, BarChart3, Plus } from "lucide-react";
import {
  getParentDeadlineNotifications,
  useCoursesStore,
} from "@/data/courses";
import {
  DEFAULT_ACTIVE_GUARDIAN_ID,
  getCoGuardiansForChild,
  getGuardianById,
} from "@/data/parent-guardian-links";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { usePrototypeState } from "@/lib/prototype-state";
import { getParentChildStats, resolveGuardianChildren } from "./child-stats";
import { ParentChildCard } from "./child-card";
import { ParentCoGuardiansOverview } from "./co-guardians-overview";
import { PARENT_COPY } from "./strings";

export function ParentFamilyOverviewScreen() {
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const copy = PARENT_COPY;
  const guardianId = state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID;
  const guardian = getGuardianById(state.parentGuardians, guardianId);
  const children = resolveGuardianChildren(
    store,
    state.parentGuardianLinks,
    guardianId,
  );
  const alerts = getParentDeadlineNotifications(
    store,
    children.map((c) => c.child.id),
  );

  return (
    <SipNenaPortalShell
      title={copy.pageTitle}
      roleOverride="parent"
      toastMessage={toast}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--sn-text-main)]">
            {copy.guardianGreeting}
            {guardian ? ` · ${guardian.shortName}` : ""}
          </h2>
          <p className="mt-1 text-base text-[var(--sn-text-secondary)]">
            {copy.guardianSub}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/parent/progress"
            data-testid="parent-overview-progress-link"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
          >
            <BarChart3 className="h-4 w-4" aria-hidden />
            <span>Student progress</span>
          </Link>
          <Link
            to="/parent/issues"
            data-testid="parent-overview-issues-link"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-rose-900 hover:bg-rose-100"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden />
            <span>
              Issues &amp; alerts
              {alerts.length > 0 ? ` (${alerts.length})` : ""}
            </span>
          </Link>
          <Link
            to="/parent/link-request"
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-[var(--sn-primary)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--sn-primary-hover)]"
          >
            <Plus className="mr-2 h-4 w-4" aria-hidden />
            {copy.linkChildBtn}
          </Link>
        </div>
      </div>

      {alerts.length > 0 ? (
        <section
          data-testid="parent-deadline-alerts"
          className="space-y-3 rounded-3xl border border-rose-200 bg-rose-50/70 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="h-5 w-5 text-rose-700"
                aria-hidden="true"
              />
              <h3 className="text-base font-extrabold text-rose-950">
                Deadline Alerts ({alerts.length})
              </h3>
            </div>
            <Link
              to="/parent/issues"
              className="text-xs font-bold text-rose-900 hover:underline"
            >
              Open full issues view →
            </Link>
          </div>
          <ul className="space-y-2">
            {alerts.slice(0, 5).map((alert) => (
              <li key={alert.id}>
                <Link
                  to="/parent/child/$studentId/issues"
                  params={{ studentId: alert.studentId }}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm transition hover:border-rose-400"
                >
                  <div>
                    <p className="font-bold text-[var(--sn-text-main)]">
                      {alert.title}
                    </p>
                    <p className="text-xs text-[var(--sn-text-secondary)]">
                      {alert.message}
                    </p>
                  </div>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
                    {alert.source === "system"
                      ? "System alert"
                      : "Teacher reminder"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {children.length === 0 ? (
        <section className="rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center shadow-xs">
          <h3 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.emptyTitle}
          </h3>
          <p className="mt-2 text-base text-[var(--sn-text-secondary)]">
            {copy.emptySub}
          </p>
          <p className="mt-4 text-sm text-[var(--sn-text-muted)]">
            {copy.linkChildHint}
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {children.map(({ child, relationship }) => (
            <ParentChildCard
              key={child.id}
              child={child}
              relationship={relationship}
              stats={getParentChildStats(store, child.id)}
              coGuardianCount={
                getCoGuardiansForChild(
                  state.parentGuardians,
                  state.parentGuardianLinks,
                  child.id,
                  guardianId,
                ).length
              }
              copy={copy}
            />
          ))}
        </section>
      )}

      <ParentCoGuardiansOverview
        guardianId={guardianId}
        linkedChildren={children.map(({ child }) => ({
          id: child.id,
          name: child.name,
        }))}
        guardians={state.parentGuardians}
        links={state.parentGuardianLinks}
        reports={state.parentGuardianReports}
        copy={copy}
        onReportSubmitted={() =>
          showToast("Report sent to school admin for review.")
        }
      />
    </SipNenaPortalShell>
  );
}
