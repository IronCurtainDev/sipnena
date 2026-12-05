import type { Permission } from "@repo/contracts";
import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/app/empty-state";
import { Feedback } from "@/components/app/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import {
  adminAreaPermissions,
  useAccess,
  type Access,
} from "@/features/access/use-access";

export function AdminAccessGuard({
  anyOf,
  children,
}: {
  anyOf: Permission[];
  children: (access: Access) => ReactNode;
}) {
  const access = useAccess();

  if (access.pending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-56 w-full rounded-3xl" />
      </div>
    );
  }

  if (access.error) {
    return <Feedback error={access.error} />;
  }

  if (!access.canAny(...anyOf)) {
    const canViewHub = access.canAny(...adminAreaPermissions);
    return (
      <section className="rounded-3xl border border-slate-300 bg-white p-6 shadow-xs">
        <EmptyState
          icon={ShieldAlert}
          title="You do not have permission to view this section."
          description="Ask an administrator to grant your role the required permission."
          action={
            canViewHub ? (
              <Link
                to="/admin"
                className="inline-flex min-h-11 items-center rounded-xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:opacity-90"
              >
                Back to Admin Home
              </Link>
            ) : undefined
          }
        />
      </section>
    );
  }

  return <>{children(access)}</>;
}
