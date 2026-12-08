import type { Permission } from "@repo/contracts";
import type { LucideIcon } from "lucide-react";
import { ClipboardList, Files, ShieldCheck, Users } from "lucide-react";
import type { ReactNode } from "react";
import { RolesManagement } from "@/features/access/roles-management";
import { AuditLogManagement } from "@/features/admin/audit-log-management";
import { FileManagement } from "@/features/admin/file-management";
import { UserManagement } from "@/features/admin/user-management";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { authClient } from "@/lib/auth/client";
import { AdminAccessGuard } from "./admin-access-guard";

function PlatformPage({
  title,
  subtitle,
  icon: Icon,
  permission,
  children,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  permission: Permission;
  children: ReactNode;
}) {
  return (
    <NenaLokaPortalShell title={title} roleOverride="admin">
      <AdminAccessGuard anyOf={[permission]}>
        {() => (
          <div className="space-y-5">
            <header className="space-y-1">
              <div className="flex items-center gap-2 text-[var(--nl-primary)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
                <p className="text-xs font-bold uppercase tracking-wide">
                  Platform
                </p>
              </div>
              <h2 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
                {title}
              </h2>
              <p className="text-sm text-[var(--nl-text-secondary)]">
                {subtitle}
              </p>
            </header>
            <section className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs sm:p-6">
              {children}
            </section>
          </div>
        )}
      </AdminAccessGuard>
    </NenaLokaPortalShell>
  );
}

export function AdminUsersScreen() {
  const session = authClient.useSession();
  return (
    <PlatformPage
      title="Users"
      subtitle="Search accounts, set roles, reset passwords, and manage access."
      icon={Users}
      permission="user:list"
    >
      <UserManagement currentUserId={session.data?.user.id ?? ""} />
    </PlatformPage>
  );
}

export function AdminFilesScreen() {
  return (
    <PlatformPage
      title="Files"
      subtitle="Browse uploaded files across accounts and remove items when needed."
      icon={Files}
      permission="file:list-any"
    >
      <FileManagement />
    </PlatformPage>
  );
}

export function AdminRolesScreen() {
  return (
    <PlatformPage
      title="Roles"
      subtitle="Review role permissions and create or edit custom roles."
      icon={ShieldCheck}
      permission="role:list"
    >
      <RolesManagement />
    </PlatformPage>
  );
}

export function AdminAuditScreen() {
  return (
    <PlatformPage
      title="Audit log"
      subtitle="Inspect recent admin actions across teachers, students, and links."
      icon={ClipboardList}
      permission="audit:list"
    >
      <AuditLogManagement />
    </PlatformPage>
  );
}
