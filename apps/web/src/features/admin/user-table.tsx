import { SUPER_ADMIN_ROLE } from "@repo/contracts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Access } from "@/features/access/use-access";
import { formatDate, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ADMIN_USER_PAGE_SIZE, type AdminUser } from "./api";
import type { RowAction } from "./use-row-action";
import { UserRowActions } from "./user-row-actions";
import { userRoles } from "./user-roles-dialog";

function RoleBadges({
  roles,
  className,
}: {
  roles: string[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {roles.map((role) => (
        <Badge
          key={role}
          variant={role === SUPER_ADMIN_ROLE ? "default" : "outline"}
        >
          {role}
        </Badge>
      ))}
    </div>
  );
}

function StatusBadge({ user }: { user: AdminUser }) {
  if (user.banned) return <Badge variant="destructive">Banned</Badge>;
  if (user.emailVerified) return <Badge variant="secondary">Verified</Badge>;
  return <Badge variant="outline">Unverified</Badge>;
}

export function UserTable({
  users,
  total,
  offset,
  currentUserId,
  action,
  can,
  isSuperAdmin,
  isFetching,
  onOffsetChange,
}: {
  users: AdminUser[];
  total: number;
  offset: number;
  currentUserId: string;
  action: RowAction;
  can: Access["can"];
  isSuperAdmin: boolean;
  isFetching: boolean;
  onOffsetChange: (next: number) => void;
}) {
  const page = Math.floor(offset / ADMIN_USER_PAGE_SIZE) + 1;
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_USER_PAGE_SIZE));
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)]",
        isFetching && "opacity-70 transition-opacity",
      )}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">User</TableHead>
            <TableHead className="hidden sm:table-cell">Roles</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Joined</TableHead>
            <TableHead className="w-24 pr-4 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const self = user.id === currentUserId;
            return (
              <TableRow key={user.id} className="hover:bg-muted/40">
                <TableCell className="py-3 pl-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                      <AvatarFallback className="text-xs">
                        {initials(user.name, user.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid min-w-0 gap-0.5">
                      <span className="truncate font-medium">
                        {user.name}
                        {self && (
                          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                            (you)
                          </span>
                        )}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <RoleBadges roles={userRoles(user)} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    <RoleBadges roles={userRoles(user)} className="sm:hidden" />
                    <StatusBadge user={user} />
                  </div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">
                  {formatDate(user.createdAt)}
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <UserRowActions
                    user={user}
                    self={self}
                    action={action}
                    can={can}
                    canManageTarget={
                      isSuperAdmin ||
                      !userRoles(user).includes(SUPER_ADMIN_ROLE)
                    }
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--nl-border)] bg-[var(--nl-cream)]/40 p-3">
        <span className="text-sm font-semibold text-[var(--nl-text-muted)]">
          Page {page} of {pageCount} · {total}{" "}
          {total === 1 ? "account" : "accounts"}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={offset === 0 || isFetching}
            onClick={() =>
              onOffsetChange(Math.max(0, offset - ADMIN_USER_PAGE_SIZE))
            }
            className="min-h-10 rounded-xl border-[var(--nl-border)] bg-[var(--nl-surface)]"
          >
            <ChevronLeft />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={offset + ADMIN_USER_PAGE_SIZE >= total || isFetching}
            onClick={() => onOffsetChange(offset + ADMIN_USER_PAGE_SIZE)}
            className="min-h-10 rounded-xl border-[var(--nl-border)] bg-[var(--nl-surface)]"
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
