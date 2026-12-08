import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { Feedback } from "@/components/app/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import {
  adminAreaPermissions,
  type Access,
} from "@/features/access/use-access";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { AdminAccessGuard } from "./admin-access-guard";
import { AdminHubActionBanners } from "./admin-hub-alerts";
import { ADMIN_HUB_COPY } from "./admin-hub-strings";
import { AdminHubShortcuts } from "./admin-hub-shortcuts";
import { getAdminOverview } from "./api-ops";

function AdminHubContent({ access }: { access: Access }) {
  const copy = ADMIN_HUB_COPY;
  const overview = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: getAdminOverview,
  });

  const data = overview.data;
  const pendingCount = data?.parentLinks?.pendingRequests ?? 0;
  const openReportsCount = data?.guardianReports?.openReports ?? 0;

  return (
    <>
      <header className="space-y-1">
        <div className="flex items-center gap-2 text-[var(--nl-primary)]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <p className="text-xs font-bold uppercase tracking-wide">
            Operations
          </p>
        </div>
        <h2 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
          {copy.heroTitle}
        </h2>
        <p className="text-sm text-[var(--nl-text-secondary)]">
          {copy.heroSub}
        </p>
      </header>

      {overview.isError ? <Feedback error={overview.error} /> : null}

      {data ? (
        <AdminHubActionBanners
          pendingRequestsCount={pendingCount}
          pendingRequests={data.parentLinks?.pendingPreview ?? []}
          openReportsCount={openReportsCount}
          openReports={data.guardianReports?.openPreview ?? []}
        />
      ) : null}

      {overview.isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <Skeleton className="h-48 rounded-3xl" />
          <Skeleton className="h-48 rounded-3xl" />
          <Skeleton className="h-48 rounded-3xl" />
        </div>
      ) : (
        <AdminHubShortcuts access={access} data={data} />
      )}
    </>
  );
}

export function AdminHubScreen() {
  return (
    <NenaLokaPortalShell title={ADMIN_HUB_COPY.pageTitle} roleOverride="admin">
      <AdminAccessGuard anyOf={adminAreaPermissions}>
        {(access) => <AdminHubContent access={access} />}
      </AdminAccessGuard>
    </NenaLokaPortalShell>
  );
}
