import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Clock, GraduationCap, Link2, Users } from "lucide-react";
import type { Access } from "@/features/access/use-access";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { AdminAccessGuard } from "./admin-access-guard";
import { AdminStatCard } from "./admin-stat-card";
import {
  listAdminParentLinkRequests,
  listAdminParentLinks,
  listAdminParents,
} from "./api-links";
import { listAdminStudents } from "./api-ops";
import { AdminParentLinksExisting } from "./parent-links-existing";
import { AdminParentLinksManualForm } from "./parent-links-manual-form";
import { AdminParentLinksPending } from "./parent-links-pending";
import { AdminParentLinkReports } from "./parent-links-reports";
import { ADMIN_PARENT_LINKS_COPY } from "./parent-links-strings";

function AdminParentLinksContent({
  access,
  showToast,
}: {
  access: Access;
  showToast: (message: string) => void;
}) {
  const copy = ADMIN_PARENT_LINKS_COPY;
  const canLinks = access.can("parent-link:list");
  const canReports = access.can("guardian-report:list");
  const canStudents = access.can("student:list");

  const linksSummary = useQuery({
    queryKey: ["admin", "parent-links", "summary"],
    queryFn: () => listAdminParentLinks({ limit: 50 }),
    enabled: canLinks,
  });

  const pendingSummary = useQuery({
    queryKey: ["admin", "parent-link-requests", "pending-summary"],
    queryFn: () => listAdminParentLinkRequests({ status: "pending", limit: 1 }),
    enabled: canLinks,
  });

  const parents = useQuery({
    queryKey: ["admin", "parents"],
    queryFn: () => listAdminParents({ limit: 50 }),
    enabled: canLinks && access.can("parent-link:create"),
  });

  const students = useQuery({
    queryKey: ["admin", "students", "picker"],
    queryFn: () => listAdminStudents({ limit: 50 }),
    enabled:
      canStudents && access.canAny("parent-link:approve", "parent-link:create"),
  });

  const stats = linksSummary.data?.summary ?? {
    activeLinks: 0,
    linkedParents: 0,
    linkedStudents: 0,
  };
  const pendingCount = pendingSummary.data?.counts.pending ?? 0;

  return (
    <>
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
            {copy.heading}
          </h2>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {copy.pageSub}
          </p>
        </div>
        {canStudents ? (
          <Link
            to="/admin/students"
            className="inline-flex min-h-11 items-center self-start rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-cream)] sm:self-auto"
          >
            {copy.backStudents}
          </Link>
        ) : null}
      </section>

      {canLinks ? (
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminStatCard
            icon={Clock}
            label={copy.statPending}
            value={pendingCount}
            tone={
              pendingCount > 0
                ? "bg-amber-100 text-amber-950"
                : "bg-slate-200 text-slate-700"
            }
          />
          <AdminStatCard
            icon={Link2}
            label={copy.statActiveLinks}
            value={stats.activeLinks}
            tone="bg-emerald-100 text-emerald-900"
          />
          <AdminStatCard
            icon={Users}
            label={copy.statParents}
            value={stats.linkedParents}
            tone="bg-[#111827] text-amber-300"
          />
          <AdminStatCard
            icon={GraduationCap}
            label={copy.statStudents}
            value={stats.linkedStudents}
            tone="bg-sky-100 text-sky-900"
          />
        </section>
      ) : null}

      {canReports ? (
        <AdminParentLinkReports
          canResolve={access.can("guardian-report:resolve")}
          canDismiss={access.can("guardian-report:dismiss")}
          canUnlink={access.can("parent-link:delete")}
          onResolved={(msg) => showToast(msg)}
        />
      ) : null}

      {canLinks ? (
        <AdminParentLinksPending
          links={linksSummary.data?.data ?? []}
          students={students.data?.data ?? []}
          copy={copy}
          canApprove={access.can("parent-link:approve")}
          canReject={access.can("parent-link:reject")}
          onLinked={() => showToast(copy.linkedMsg)}
          onRejected={() => showToast(copy.rejectedMsg)}
          onNeedStudent={() => showToast(copy.missingSelection)}
        />
      ) : null}

      {canLinks ? (
        <AdminParentLinksExisting
          copy={copy}
          canDelete={access.can("parent-link:delete")}
          onUnlinked={() => showToast(copy.unlinkedToast)}
        />
      ) : null}

      {canLinks && access.can("parent-link:create") ? (
        <AdminParentLinksManualForm
          guardians={parents.data?.data ?? []}
          students={students.data?.data ?? []}
          copy={copy}
          onLinked={() => showToast(copy.linkedMsg)}
          onParentCreated={() => showToast("Parent account saved.")}
          onMissing={() => showToast(copy.missingSelection)}
        />
      ) : null}
    </>
  );
}

export function AdminParentLinksScreen() {
  const { toast, showToast } = useToastMessage();
  return (
    <SipNenaPortalShell
      title={ADMIN_PARENT_LINKS_COPY.pageTitle}
      roleOverride="admin"
      toastMessage={toast}
    >
      <AdminAccessGuard anyOf={["parent-link:list", "guardian-report:list"]}>
        {(access) => (
          <AdminParentLinksContent access={access} showToast={showToast} />
        )}
      </AdminAccessGuard>
    </SipNenaPortalShell>
  );
}
