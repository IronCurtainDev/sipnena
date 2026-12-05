import {
  SUPER_ADMIN_ROLE,
  isPermission,
  type Permission,
} from "@repo/contracts";
import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth/client";
import { getMyAccess, listRoles } from "./api";

// Any of these opens the admin area.
export const adminAreaPermissions: Permission[] = [
  "teacher:list",
  "student:list",
  "parent-link:list",
  "guardian-report:list",
  "user:list",
  "file:list-any",
  "role:list",
  "audit:list",
];

// Hides controls the user cannot use; the API still enforces every permission.
export function useAccess(enabled = true) {
  const { data: session } = authClient.useSession();
  const userId = session?.user.id;
  const access = useQuery({
    queryKey: ["access", "me", userId],
    queryFn: getMyAccess,
    enabled: enabled && Boolean(userId),
    staleTime: 60_000,
  });
  const permissions = (access.data?.permissions ?? []).filter(isPermission);
  const granted = new Set(permissions);
  return {
    pending: access.isPending,
    error: access.error,
    roles: access.data?.roles ?? [],
    permissions,
    isSuperAdmin: access.data?.roles.includes(SUPER_ADMIN_ROLE) ?? false,
    can: (permission: Permission) => granted.has(permission),
    canAny: (...permissions: Permission[]) =>
      permissions.some((permission) => granted.has(permission)),
  };
}

export type Access = ReturnType<typeof useAccess>;

export function useRoles(enabled = true) {
  return useQuery({
    queryKey: ["access", "roles"],
    queryFn: listRoles,
    enabled,
  });
}
