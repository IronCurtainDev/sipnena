import type { Permission } from "@repo/contracts";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Flag } from "lucide-react";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/app/empty-state";
import type { Access } from "@/features/access/use-access";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { AdminAccessGuard } from "./admin-access-guard";
import { listAdminParentLinks, listAdminParents } from "./api-links";
import { listAdminStudents } from "./api-ops";
import { AdminParentLinksExisting } from "./parent-links-existing";
import { AdminParentLinksManualForm } from "./parent-links-manual-form";
import { AdminParentLinksPending } from "./parent-links-pending";
import { AdminParentLinkReports } from "./parent-links-reports";
import { ADMIN_PARENT_LINKS_COPY } from "./parent-links-strings";

function OperationFrame({
  title,
  anyOf,
  children,
}: {
  title: string;
  anyOf: Permission[];
  children: (access: Access, showToast: (message: string) => void) => ReactNode;
}) {
  const { toast, showToast } = useToastMessage();
  const copy = ADMIN_PARENT_LINKS_COPY;
  return (
    <NenaLokaPortalShell
      title={title}
      roleOverride="admin"
      toastMessage={toast}
    >
      <AdminAccessGuard anyOf={anyOf}>
        {(access) => (
          <div className="space-y-5">
            <div>
              <Link
                to="/admin/links"
                className="text-sm font-bold text-[var(--nl-primary)] hover:underline"
              >
                {copy.backLinks}
              </Link>
              <h2 className="mt-2 text-xl font-extrabold text-[var(--nl-text-main)]">
                {title}
              </h2>
            </div>
            {children(access, showToast)}
          </div>
        )}
      </AdminAccessGuard>
    </NenaLokaPortalShell>
  );
}

function RequestsBody({
  access,
  showToast,
}: {
  access: Access;
  showToast: (msg: string) => void;
}) {
  const copy = ADMIN_PARENT_LINKS_COPY;
  const canStudents = access.can("student:list");
  const linksSummary = useQuery({
    queryKey: ["admin", "parent-links", "summary"],
    queryFn: () => listAdminParentLinks({ limit: 50 }),
  });
  const students = useQuery({
    queryKey: ["admin", "students", "picker"],
    queryFn: () => listAdminStudents({ limit: 50 }),
    enabled: canStudents && access.can("parent-link:approve"),
  });
  return (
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
  );
}

function NewLinkBody({
  access,
  showToast,
}: {
  access: Access;
  showToast: (msg: string) => void;
}) {
  const copy = ADMIN_PARENT_LINKS_COPY;
  const parents = useQuery({
    queryKey: ["admin", "parents"],
    queryFn: () => listAdminParents({ limit: 50 }),
  });
  const students = useQuery({
    queryKey: ["admin", "students", "picker"],
    queryFn: () => listAdminStudents({ limit: 50 }),
    enabled: access.can("student:list"),
  });
  return (
    <AdminParentLinksManualForm
      guardians={parents.data?.data ?? []}
      students={students.data?.data ?? []}
      copy={copy}
      onLinked={() => showToast(copy.linkedMsg)}
      onParentCreated={() => showToast("Parent account saved.")}
      onMissing={() => showToast(copy.missingSelection)}
    />
  );
}

export function AdminParentLinkRequestsScreen() {
  const copy = ADMIN_PARENT_LINKS_COPY;
  return (
    <OperationFrame title={copy.opRequestsTitle} anyOf={["parent-link:list"]}>
      {(access, showToast) => (
        <RequestsBody access={access} showToast={showToast} />
      )}
    </OperationFrame>
  );
}

export function AdminParentLinkActiveScreen() {
  const copy = ADMIN_PARENT_LINKS_COPY;
  return (
    <OperationFrame title={copy.opActiveTitle} anyOf={["parent-link:list"]}>
      {(access, showToast) => (
        <AdminParentLinksExisting
          copy={copy}
          canDelete={access.can("parent-link:delete")}
          onUnlinked={() => showToast(copy.unlinkedToast)}
        />
      )}
    </OperationFrame>
  );
}

export function AdminParentLinkNewScreen() {
  const copy = ADMIN_PARENT_LINKS_COPY;
  return (
    <OperationFrame title={copy.opNewTitle} anyOf={["parent-link:create"]}>
      {(access, showToast) => (
        <NewLinkBody access={access} showToast={showToast} />
      )}
    </OperationFrame>
  );
}

export function AdminParentLinkReportsScreen() {
  const copy = ADMIN_PARENT_LINKS_COPY;
  return (
    <OperationFrame
      title={copy.opReportsTitle}
      anyOf={["guardian-report:list"]}
    >
      {(access, showToast) => (
        <AdminParentLinkReports
          canResolve={access.can("guardian-report:resolve")}
          canDismiss={access.can("guardian-report:dismiss")}
          canUnlink={access.can("parent-link:delete")}
          onResolved={(msg) => showToast(msg)}
          emptyFallback={
            <EmptyState
              icon={Flag}
              title={copy.reportsEmptyTitle}
              description={copy.reportsEmptyDesc}
            />
          }
        />
      )}
    </OperationFrame>
  );
}
