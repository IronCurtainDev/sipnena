import type { AdminGuardianRelationship } from "@repo/contracts";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { Search, Unlink } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Feedback } from "@/components/app/feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import { deleteAdminParentLink, listAdminParentLinks } from "./api-links";
import type { AdminParentLinksCopy } from "./parent-links-strings";

interface Props {
  copy: AdminParentLinksCopy;
  canDelete: boolean;
  onUnlinked: () => void;
}

export function AdminParentLinksExisting({
  copy,
  canDelete,
  onUnlinked,
}: Props) {
  const [search, setSearch] = useState("");
  const [relFilter, setRelFilter] = useState<"all" | AdminGuardianRelationship>(
    "all",
  );
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const deferredSearch = useDeferredValue(search);

  const query = useInfiniteQuery({
    queryKey: [
      "admin",
      "parent-links",
      { search: deferredSearch, relationship: relFilter },
    ],
    queryFn: ({ pageParam }) =>
      listAdminParentLinks({
        search: deferredSearch,
        relationship: relFilter,
        cursor: pageParam,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.meta.nextCursor,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminParentLink(id),
    onSuccess: () => {
      setActionError(null);
      setConfirmId(null);
      onUnlinked();
    },
    onError: (err) => setActionError(err),
  });

  const rows = query.data?.pages.flatMap((page) => page.data) ?? [];
  const totalActive = query.data?.pages[0]?.summary.activeLinks ?? 0;

  return (
    <section className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.existingHeading} ({totalActive})
          </h2>
          <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
            {copy.existingSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sn-text-muted)]"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={copy.searchPlaceholder}
              data-testid="admin-links-search"
              className="h-11 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] pl-9 pr-3 text-sm text-[var(--sn-text-main)]"
            />
          </label>
          <select
            aria-label="Filter by relationship"
            value={relFilter}
            onChange={(e) =>
              setRelFilter(e.target.value as "all" | AdminGuardianRelationship)
            }
            className="h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-xs font-bold text-[var(--sn-text-main)]"
          >
            <option value="all">All relationships</option>
            <option value="mother">Mother</option>
            <option value="father">Father</option>
            <option value="guardian">Guardian</option>
          </select>
        </div>
      </div>

      <Feedback error={actionError} />

      {query.isPending ? (
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : query.isError ? (
        <Feedback error={query.error} />
      ) : totalActive === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
          {copy.noExistingLinks}
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
          {copy.noMatchingLinks}
        </p>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-[var(--sn-border)]">
            <div className="divide-y divide-[var(--sn-border)] md:hidden">
              {rows.map((link) => {
                const confirming = confirmId === link.id;
                const busy =
                  deleteMutation.isPending &&
                  deleteMutation.variables === link.id;
                return (
                  <div key={link.id} className="space-y-2 p-4 text-sm">
                    <p className="font-extrabold text-[var(--sn-text-main)]">
                      {link.guardianName}
                      <span className="ml-2 text-xs font-medium text-[var(--sn-text-secondary)]">
                        {link.guardianEmail}
                      </span>
                    </p>
                    <p className="text-xs text-[var(--sn-text-secondary)]">
                      Child:{" "}
                      <span className="font-bold text-[var(--sn-text-main)]">
                        {link.studentName}
                      </span>
                      {link.studentGrade && link.studentMedium
                        ? ` · ${formatGrade("en", link.studentGrade)} · ${formatMedium("en", link.studentMedium)}`
                        : ""}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold capitalize text-[var(--sn-primary)]">
                        {link.relationship}
                      </span>
                      {canDelete ? (
                        confirming ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => deleteMutation.mutate(link.id)}
                              className="min-h-11 rounded-xl bg-rose-700 px-3 text-xs font-bold text-white disabled:opacity-50"
                            >
                              {copy.confirmUnlinkBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              className="min-h-11 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold"
                            >
                              {copy.cancelBtn}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmId(link.id)}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:border-rose-300 hover:text-rose-800"
                          >
                            <Unlink className="h-3.5 w-3.5" aria-hidden />
                            <span>{copy.unlinkBtn}</span>
                          </button>
                        )
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-[var(--sn-border)] bg-[var(--sn-cream)]/60 text-xs font-bold uppercase tracking-wide text-[var(--sn-text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Parent / Guardian</th>
                    <th className="px-4 py-3">Linked Student</th>
                    <th className="px-4 py-3">Relationship</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sn-border)]">
                  {rows.map((link) => {
                    const confirming = confirmId === link.id;
                    const busy =
                      deleteMutation.isPending &&
                      deleteMutation.variables === link.id;
                    return (
                      <tr
                        key={link.id}
                        data-testid={`admin-existing-link-${link.guardianUserId}-${link.studentUserId}`}
                        className="align-middle hover:bg-[var(--sn-cream)]/40"
                      >
                        <td className="px-4 py-3">
                          <p className="font-bold text-[var(--sn-text-main)]">
                            {link.guardianName}
                          </p>
                          <p className="text-xs text-[var(--sn-text-muted)]">
                            {link.guardianEmail}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-bold text-[var(--sn-text-main)]">
                            {link.studentName}
                          </p>
                          <p className="text-xs text-[var(--sn-text-muted)]">
                            {link.studentEmail}
                            {link.studentGrade && link.studentMedium
                              ? ` · ${formatGrade("en", link.studentGrade)} · ${formatMedium("en", link.studentMedium)}`
                              : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[var(--sn-olive)] px-3 py-1 text-xs font-bold capitalize text-[var(--sn-primary)]">
                            {link.relationship}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {canDelete ? (
                            confirming ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busy}
                                  data-testid={`admin-confirm-unlink-${link.id}`}
                                  onClick={() => deleteMutation.mutate(link.id)}
                                  className="min-h-11 rounded-xl bg-rose-700 px-3 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50"
                                >
                                  {copy.confirmUnlinkBtn}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmId(null)}
                                  className="min-h-11 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)]"
                                >
                                  {copy.cancelBtn}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                data-testid={`admin-unlink-${link.id}`}
                                onClick={() => setConfirmId(link.id)}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:border-rose-300 hover:text-rose-800"
                              >
                                <Unlink className="h-3.5 w-3.5" aria-hidden />
                                <span>{copy.unlinkBtn}</span>
                              </button>
                            )
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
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
