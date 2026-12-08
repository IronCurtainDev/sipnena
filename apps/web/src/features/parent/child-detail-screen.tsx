import { Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, BarChart3 } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import { useOptionalRouteParam } from "@/lib/route-params";
import { ParentUnlinkedChildNotice } from "./issues-panels";
import { mapParentChildToStudent, mapRelationship } from "./parent-api-mappers";
import { ParentChildReportTabs } from "./parent-child-report-tabs";
import { PARENT_COPY } from "./strings";
import { useParentChildReport, useParentMe } from "./use-parent-api";

export function ParentChildDetailScreen() {
  const studentId = useOptionalRouteParam("studentId");
  const navigate = useNavigate();
  const { toast } = useToastMessage();
  const copy = PARENT_COPY;
  const me = useParentMe();
  const childRow = (me.data?.children ?? []).find(
    (row) => row.studentUserId === studentId,
  );
  const reportQuery = useParentChildReport(childRow?.studentUserId);

  if (!me.isPending && (!studentId || !childRow)) {
    return (
      <NenaLokaPortalShell title={copy.pageTitle} roleOverride="parent">
        <ParentUnlinkedChildNotice />
      </NenaLokaPortalShell>
    );
  }

  if (!childRow) {
    return (
      <NenaLokaPortalShell title={copy.pageTitle} roleOverride="parent">
        <p className="text-sm text-[var(--nl-text-secondary)]">Loading…</p>
      </NenaLokaPortalShell>
    );
  }

  const student = mapParentChildToStudent(childRow);
  const relationship = mapRelationship(childRow.relationship);

  return (
    <NenaLokaPortalShell
      title={student.name}
      roleOverride="parent"
      toastMessage={toast}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/parent"
          aria-label={copy.backToChildren}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-2xl font-extrabold text-[var(--nl-text-main)]">
            {student.name}
          </h2>
          <p className="text-sm text-[var(--nl-text-secondary)]">
            {formatGrade("en", student.grade)} ·{" "}
            {formatMedium("en", student.medium)} ·{" "}
            {copy.relationship[relationship]}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void navigate({
                to: "/parent/child/$studentId/issues",
                params: { studentId: student.id },
              })
            }
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-sm font-bold text-rose-900 hover:bg-rose-100"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden />
            Issues &amp; alerts
          </button>
          <button
            type="button"
            onClick={() =>
              void navigate({
                to: "/parent/child/$studentId/progress",
                params: { studentId: student.id },
              })
            }
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--nl-primary-hover)]"
          >
            <BarChart3 className="h-4 w-4" aria-hidden />
            Progress summary
          </button>
        </div>
      </div>

      {reportQuery.isPending ? (
        <div className="space-y-3 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6">
          <div className="h-6 w-48 animate-pulse rounded-lg bg-[var(--nl-olive)]" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-[var(--nl-cream)]" />
        </div>
      ) : reportQuery.isError || !reportQuery.data ? (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-semibold text-rose-900">
          Could not load your child&apos;s detailed learning report. Please try
          again.
        </p>
      ) : (
        <ParentChildReportTabs report={reportQuery.data} />
      )}
    </NenaLokaPortalShell>
  );
}
