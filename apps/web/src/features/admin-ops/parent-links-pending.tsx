import type {
  AdminParentLink,
  AdminParentLinkRequestStatus,
  AdminStudent,
} from "@repo/contracts";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Feedback } from "@/components/app/feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  approveAdminParentLinkRequest,
  listAdminParentLinkRequests,
  rejectAdminParentLinkRequest,
} from "./api-links";
import { AdminParentLinkRequestCard } from "./parent-links-request-card";
import type { AdminParentLinksCopy } from "./parent-links-strings";

interface Props {
  links: AdminParentLink[];
  students: AdminStudent[];
  copy: AdminParentLinksCopy;
  canApprove: boolean;
  canReject: boolean;
  onLinked: () => void;
  onRejected: () => void;
  onNeedStudent: () => void;
}

export function AdminParentLinksPending({
  links,
  students,
  copy,
  canApprove,
  canReject,
  onLinked,
  onRejected,
  onNeedStudent,
}: Props) {
  const [tab, setTab] = useState<AdminParentLinkRequestStatus>("pending");
  const [selectedByRequest, setSelectedByRequest] = useState<
    Record<string, string>
  >({});
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionError, setActionError] = useState<unknown>(null);

  const query = useInfiniteQuery({
    queryKey: ["admin", "parent-link-requests", tab],
    queryFn: ({ pageParam }) =>
      listAdminParentLinkRequests({ status: tab, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.meta.nextCursor,
  });

  const approveMutation = useMutation({
    mutationFn: ({
      id,
      studentUserId,
    }: {
      id: string;
      studentUserId: string;
    }) => approveAdminParentLinkRequest(id, { studentUserId }),
    onSuccess: () => {
      setActionError(null);
      setRejectingId(null);
      onLinked();
    },
    onError: (err) => setActionError(err),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      rejectAdminParentLinkRequest(id, { reason: reason || undefined }),
    onSuccess: () => {
      setActionError(null);
      setRejectingId(null);
      setRejectReason("");
      onRejected();
    },
    onError: (err) => setActionError(err),
  });

  const visible = query.data?.pages.flatMap((page) => page.data) ?? [];
  const counts = query.data?.pages[0]?.counts ?? {
    pending: 0,
    linked: 0,
    rejected: 0,
  };
  const busyId = approveMutation.isPending
    ? approveMutation.variables?.id
    : rejectMutation.isPending
      ? rejectMutation.variables?.id
      : null;

  return (
    <section className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.queueHeading}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
            {copy.queueSub}
          </p>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Request status"
        >
          {(
            [
              ["pending", copy.tabPending, counts.pending],
              ["linked", copy.tabApproved, counts.linked],
              ["rejected", copy.tabRejected, counts.rejected],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              data-testid={`admin-links-tab-${id}`}
              onClick={() => setTab(id)}
              className={`min-h-11 rounded-full px-4 text-xs font-extrabold transition ${
                tab === id
                  ? "bg-[#111827] text-amber-300"
                  : "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-secondary)] hover:text-[var(--sn-text-main)]"
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>
      </div>

      <Feedback error={actionError} />

      {query.isPending ? (
        <Skeleton className="h-36 w-full rounded-2xl" />
      ) : query.isError ? (
        <Feedback error={query.error} />
      ) : visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
          {tab === "pending"
            ? copy.noPending
            : tab === "linked"
              ? copy.noApproved
              : copy.noRejected}
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {visible.map((r) => (
              <AdminParentLinkRequestCard
                key={r.id}
                request={r}
                tab={tab}
                students={students}
                links={links}
                copy={copy}
                selectedStudentId={selectedByRequest[r.id]}
                isRejecting={rejectingId === r.id}
                rejectReason={rejectReason}
                canApprove={canApprove}
                canReject={canReject}
                busy={busyId === r.id}
                onSelectStudent={(studentId) =>
                  setSelectedByRequest((prev) => ({
                    ...prev,
                    [r.id]: studentId,
                  }))
                }
                onToggleReject={() => {
                  setRejectingId(rejectingId === r.id ? null : r.id);
                  setRejectReason("");
                }}
                onRejectReasonChange={setRejectReason}
                onApprove={(studentUserId) =>
                  approveMutation.mutate({ id: r.id, studentUserId })
                }
                onConfirmReject={() =>
                  rejectMutation.mutate({ id: r.id, reason: rejectReason })
                }
                onNeedStudent={onNeedStudent}
              />
            ))}
          </ul>
          {query.hasNextPage ? (
            <div className="flex justify-center">
              <Button
                variant="outline"
                disabled={query.isFetchingNextPage}
                onClick={() => void query.fetchNextPage()}
              >
                {query.isFetchingNextPage ? "Loading…" : "Load more"}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
