import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Clock, GraduationCap, Link2, Users } from "lucide-react";
import type { Access } from "@/features/access/use-access";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { AdminAccessGuard } from "./admin-access-guard";
import { AdminStatCard } from "./admin-stat-card";
import {
  listAdminGuardianReports,
  listAdminParentLinkRequests,
  listAdminParentLinks,
} from "./api-links";
import { ParentLinksChooserCards } from "./parent-links-chooser";
import { ADMIN_PARENT_LINKS_COPY } from "./parent-links-strings";

function AdminParentLinksChooser({ access }: { access: Access }) {
  const copy = ADMIN_PARENT_LINKS_COPY;
  const canLinks = access.can("parent-link:list");
  const canReports = access.can("guardian-report:list");
  const canCreate = access.can("parent-link:create");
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

  const reportsSummary = useQuery({
    queryKey: ["admin", "guardian-reports", "open-summary"],
    queryFn: () => listAdminGuardianReports({ status: "open", limit: 1 }),
    enabled: canReports,
  });

  const stats = linksSummary.data?.summary ?? {
    activeLinks: 0,
    linkedParents: 0,
    linkedStudents: 0,
  };
  const pendingCount = pendingSummary.data?.counts.pending ?? 0;
  const openReports = reportsSummary.data?.counts.open ?? 0;

  return (
    <>
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--nl-text-main)]">
            {copy.heading}
          </h2>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
            {copy.pageSub}
          </p>
        </div>
        {canStudents ? (
          <Link
            to="/admin/students"
            className="inline-flex min-h-11 items-center self-start rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-cream)] sm:self-auto"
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
                : "bg-[var(--nl-olive)] text-[var(--nl-text-secondary)]"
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
            tone="bg-[var(--nl-surface-muted)] text-[var(--nl-primary)]"
          />
          <AdminStatCard
            icon={GraduationCap}
            label={copy.statStudents}
            value={stats.linkedStudents}
            tone="bg-sky-100 text-sky-900"
          />
        </section>
      ) : null}

      <ParentLinksChooserCards
        pendingCount={pendingCount}
        activeLinks={stats.activeLinks}
        openReports={openReports}
        canLinks={canLinks}
        canCreate={canCreate}
        canReports={canReports}
      />
    </>
  );
}

export function AdminParentLinksScreen() {
  return (
    <NenaLokaPortalShell
      title={ADMIN_PARENT_LINKS_COPY.pageTitle}
      roleOverride="admin"
    >
      <AdminAccessGuard anyOf={["parent-link:list", "guardian-report:list"]}>
        {(access) => <AdminParentLinksChooser access={access} />}
      </AdminAccessGuard>
    </NenaLokaPortalShell>
  );
}
