import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { useState } from "react";
import { Feedback } from "@/components/app/feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  dismissAdminGuardianReport,
  listAdminGuardianReports,
  resolveAdminGuardianReport,
} from "./api-links";
import { AdminGuardianReportCard } from "./parent-links-report-card";

interface Props {
  canResolve: boolean;
  canDismiss: boolean;
  canUnlink: boolean;
  onResolved: (message: string) => void;
}

export function AdminParentLinkReports({
  canResolve,
  canDismiss,
  canUnlink,
  onResolved,
}: Props) {
  const [tab, setTab] = useState<"open" | "closed">("open");
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState<unknown>(null);

  const query = useInfiniteQuery({
    queryKey: ["admin", "guardian-reports", tab],
    queryFn: ({ pageParam }) =>
      listAdminGuardianReports({ status: tab, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.meta.nextCursor,
  });

  const resolveMutation = useMutation({
    mutationFn: ({
      id,
      resolutionNote,
      unlinkTarget,
    }: {
      id: string;
      resolutionNote?: string;
      unlinkTarget: boolean;
    }) =>
      resolveAdminGuardianReport(id, {
        resolutionNote,
        unlinkTarget,
      }),
    onSuccess: (_data, vars) => {
      setActionError(null);
      onResolved(
        vars.unlinkTarget
          ? "Guardian unlinked and report marked resolved."
          : "Report marked resolved.",
      );
    },
    onError: (err) => setActionError(err),
  });

  const dismissMutation = useMutation({
    mutationFn: ({
      id,
      resolutionNote,
    }: {
      id: string;
      resolutionNote?: string;
    }) => dismissAdminGuardianReport(id, { resolutionNote }),
    onSuccess: () => {
      setActionError(null);
      onResolved("Report dismissed.");
    },
    onError: (err) => setActionError(err),
  });

  const visible = query.data?.pages.flatMap((page) => page.data) ?? [];
  const counts = query.data?.pages[0]?.counts ?? { open: 0, closed: 0 };
  const busyId = resolveMutation.isPending
    ? resolveMutation.variables?.id
    : dismissMutation.isPending
      ? dismissMutation.variables?.id
      : null;

  if (
    !query.isPending &&
    !query.isError &&
    counts.open === 0 &&
    counts.closed === 0
  ) {
    return null;
  }

  return (
    <section
      data-testid="admin-guardian-reports"
      className="space-y-4 rounded-3xl border border-rose-200 bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Flag className="h-5 w-5 text-rose-700" aria-hidden />
            <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
              Guardian Access &amp; Safety Reports
            </h2>
          </div>
          <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
            Issues reported by parents about co-guardians or child access.
            Unlinking immediately removes that adult&apos;s access.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Report status"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "open"}
            onClick={() => setTab("open")}
            className={`min-h-11 rounded-full px-4 text-xs font-extrabold ${
              tab === "open"
                ? "bg-rose-700 text-white"
                : "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-secondary)]"
            }`}
          >
            Open ({counts.open})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "closed"}
            onClick={() => setTab("closed")}
            className={`min-h-11 rounded-full px-4 text-xs font-extrabold ${
              tab === "closed"
                ? "bg-[#111827] text-amber-300"
                : "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-secondary)]"
            }`}
          >
            Resolved ({counts.closed})
          </button>
        </div>
      </div>

      <Feedback error={actionError} />

      {query.isPending ? (
        <Skeleton className="h-32 w-full rounded-2xl" />
      ) : query.isError ? (
        <Feedback error={query.error} />
      ) : visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-5 text-center text-sm text-[var(--sn-text-secondary)]">
          {tab === "open"
            ? "No open guardian access reports."
            : "No resolved reports yet."}
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {visible.map((r) => {
              const note = notesById[r.id] ?? "";
              return (
                <AdminGuardianReportCard
                  key={r.id}
                  report={r}
                  note={note}
                  canResolve={canResolve}
                  canDismiss={canDismiss}
                  canUnlink={canUnlink}
                  busy={busyId === r.id}
                  onNoteChange={(val) =>
                    setNotesById((prev) => ({ ...prev, [r.id]: val }))
                  }
                  onResolve={(unlinkTarget) =>
                    resolveMutation.mutate({
                      id: r.id,
                      unlinkTarget,
                      resolutionNote:
                        note.trim() ||
                        (unlinkTarget
                          ? `${r.targetGuardianName} was unlinked from ${r.studentName}.`
                          : "Reviewed and resolved by school admin."),
                    })
                  }
                  onDismiss={() =>
                    dismissMutation.mutate({
                      id: r.id,
                      resolutionNote:
                        note.trim() ||
                        "Verified with school records; no change required.",
                    })
                  }
                />
              );
            })}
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
