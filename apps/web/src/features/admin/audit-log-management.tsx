import type { AdminAuditTargetType } from "@repo/contracts";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ClipboardList, RefreshCw } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/app/empty-state";
import { Feedback } from "@/components/app/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminListPager } from "@/features/admin-ops/admin-list-pager";
import { listAdminAudit } from "@/features/admin-ops/api-ops";
import { formatDate } from "@/lib/format";

const TARGET_OPTIONS: Array<{
  value: "all" | AdminAuditTargetType;
  label: string;
}> = [
  { value: "all", label: "All resources" },
  { value: "teacher", label: "Teachers" },
  { value: "student", label: "Students" },
  { value: "parent-link", label: "Parent links" },
  { value: "parent-link-request", label: "Link requests" },
  { value: "guardian-report", label: "Safety reports" },
  { value: "user", label: "Users" },
  { value: "role", label: "Roles" },
  { value: "file", label: "Files" },
];

export function AuditLogManagement() {
  const [targetType, setTargetType] = useState<"all" | AdminAuditTargetType>(
    "all",
  );
  const audit = useInfiniteQuery({
    queryKey: ["admin", "audit", targetType],
    queryFn: ({ pageParam }) =>
      listAdminAudit({ targetType, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.meta.nextCursor,
  });
  const rows = audit.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <section className="grid grid-cols-1 gap-4" data-testid="admin-audit-log">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="text-sm text-[var(--nl-text-secondary)]">
          Recorded admin actions across accounts, roles, teachers, students, and
          parent links.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter audit log by resource"
            value={targetType}
            onChange={(e) =>
              setTargetType(e.target.value as "all" | AdminAuditTargetType)
            }
            data-testid="admin-audit-filter"
            className="h-9 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-sm"
          >
            {TARGET_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void audit.refetch()}
            disabled={audit.isFetching}
          >
            <RefreshCw />
            Refresh
          </Button>
        </div>
      </div>

      {audit.isPending ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : audit.isError ? (
        <Feedback error={audit.error} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No audit events yet."
          description="Admin mutations appear here automatically."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">When</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead className="pr-4">Target ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="pl-4 text-xs text-muted-foreground">
                    {formatDate(entry.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="grid gap-0.5">
                      <span className="font-medium">
                        {entry.actorName ?? entry.actorUserId}
                      </span>
                      {entry.actorEmail ? (
                        <span className="text-xs text-muted-foreground">
                          {entry.actorEmail}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{entry.action}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{entry.targetType}</Badge>
                  </TableCell>
                  <TableCell className="pr-4 font-mono text-xs text-muted-foreground">
                    {entry.targetId ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AdminListPager
        shown={rows.length}
        hasNextPage={Boolean(audit.hasNextPage)}
        isLoadingMore={audit.isFetchingNextPage}
        onLoadMore={() => void audit.fetchNextPage()}
      />
    </section>
  );
}
