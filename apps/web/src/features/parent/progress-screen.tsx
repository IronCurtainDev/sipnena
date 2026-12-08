import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useOptionalRouteParam } from "@/lib/route-params";
import { ParentApiProgressChildCard } from "./api-progress-child-card";
import { ParentUnlinkedChildNotice } from "./issues-panels";
import { useParentMe } from "./use-parent-api";

export function ParentProgressScreen() {
  const routeStudentId = useOptionalRouteParam("studentId");
  const me = useParentMe();
  const linked = me.data?.children ?? [];
  const [pickedId, setPickedId] = useState<string>("all");
  const activeFilter = routeStudentId ?? pickedId;

  const visibleRows =
    activeFilter === "all"
      ? linked
      : linked.filter((row) => row.studentUserId === activeFilter);
  const scopedChild = routeStudentId
    ? linked.find((row) => row.studentUserId === routeStudentId)
    : undefined;

  if (routeStudentId && !me.isPending && !scopedChild) {
    return (
      <NenaLokaPortalShell title="Student Progress" roleOverride="parent">
        <ParentUnlinkedChildNotice />
      </NenaLokaPortalShell>
    );
  }

  return (
    <NenaLokaPortalShell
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
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-text-main)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              <span>Back to child overview</span>
            </Link>
          ) : (
            <>
              <h2 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
                Student Progress Report
              </h2>
              <p className="mt-0.5 text-sm text-[var(--nl-text-secondary)]">
                Course completion for your linked children.
              </p>
            </>
          )}
        </div>
      </div>

      {!routeStudentId && linked.length > 1 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPickedId("all")}
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${
              activeFilter === "all"
                ? "bg-[var(--nl-primary)] text-white"
                : "border border-[var(--nl-border)] bg-[var(--nl-surface)]"
            }`}
          >
            All children
          </button>
          {linked.map((child) => (
            <button
              key={child.studentUserId}
              type="button"
              onClick={() => setPickedId(child.studentUserId)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                activeFilter === child.studentUserId
                  ? "bg-[var(--nl-primary)] text-white"
                  : "border border-[var(--nl-border)] bg-[var(--nl-surface)]"
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        {me.isPending ? (
          <p className="text-sm text-[var(--nl-text-secondary)]">Loading…</p>
        ) : visibleRows.length === 0 ? (
          <p className="text-sm text-[var(--nl-text-secondary)]">
            No linked children yet.
          </p>
        ) : (
          visibleRows.map((child) => (
            <ParentApiProgressChildCard
              key={child.studentUserId}
              child={child}
            />
          ))
        )}
      </div>
    </NenaLokaPortalShell>
  );
}
