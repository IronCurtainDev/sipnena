import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { DEFAULT_ACTIVE_GUARDIAN_ID } from "@/data/parent-guardian-links";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { usePrototypeState } from "@/lib/prototype-state";
import { useOptionalRouteParam } from "@/lib/route-params";
import { resolveGuardianChildren } from "./child-stats";
import {
  ParentChildFilterBar,
  ParentUnlinkedChildNotice,
} from "./issues-panels";
import { ParentChildProgressCard } from "./progress-child-card";

export function ParentProgressScreen() {
  const routeStudentId = useOptionalRouteParam("studentId");
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const guardianId = state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID;
  const linked = resolveGuardianChildren(
    store,
    state.parentGuardianLinks,
    guardianId,
  );
  const [pickedId, setPickedId] = useState<string>("all");
  const activeFilter = routeStudentId ?? pickedId;

  const visibleRows =
    activeFilter === "all"
      ? linked
      : linked.filter((r) => r.child.id === activeFilter);
  const scopedChild = routeStudentId
    ? linked.find((r) => r.child.id === routeStudentId)?.child
    : undefined;

  if (routeStudentId && !scopedChild) {
    return (
      <SipNenaPortalShell title="Student Progress" roleOverride="parent">
        <ParentUnlinkedChildNotice />
      </SipNenaPortalShell>
    );
  }

  return (
    <SipNenaPortalShell
      title={
        scopedChild ? `${scopedChild.name} · Progress` : "Student Progress"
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
                Student Progress Report
              </h2>
              <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
                Course completion, lessons watched, quiz scores, and assignment
                marks for your linked children.
              </p>
            </>
          )}
        </div>
        <Link
          to={
            routeStudentId
              ? "/parent/child/$studentId/issues"
              : "/parent/issues"
          }
          params={routeStudentId ? { studentId: routeStudentId } : undefined}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-rose-900 hover:bg-rose-100"
        >
          <AlertTriangle className="h-4 w-4" aria-hidden />
          <span>View issues &amp; alerts →</span>
        </Link>
      </div>

      {!routeStudentId ? (
        <ParentChildFilterBar
          childrenList={linked.map((r) => r.child)}
          activeId={activeFilter}
          onChange={setPickedId}
        />
      ) : null}

      {visibleRows.length === 0 ? (
        <section className="rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center">
          <p className="text-base font-bold text-[var(--sn-text-main)]">
            No linked children found.
          </p>
        </section>
      ) : (
        <div className="space-y-6" data-testid="parent-progress-report">
          {visibleRows.map(({ child }) => (
            <ParentChildProgressCard
              key={child.id}
              store={store}
              child={child}
            />
          ))}
        </div>
      )}
    </SipNenaPortalShell>
  );
}
