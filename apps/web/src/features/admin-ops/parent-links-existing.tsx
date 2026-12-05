import { useState } from "react";
import { Search, Unlink } from "lucide-react";
import type { StudentAccount } from "@/data/courses";
import { adminUnlinkParentFromChild } from "@/data/parent-guardian-mutations";
import type {
  GuardianRelationship,
  ParentGuardianAccount,
  ParentGuardianLink,
} from "@/data/parent-guardian-links";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AdminParentLinksCopy } from "./parent-links-strings";

interface Props {
  links: ParentGuardianLink[];
  guardians: ParentGuardianAccount[];
  students: StudentAccount[];
  copy: AdminParentLinksCopy;
  onUnlinked: () => void;
}

export function AdminParentLinksExisting({
  links,
  guardians,
  students,
  copy,
  onUnlinked,
}: Props) {
  const [search, setSearch] = useState("");
  const [relFilter, setRelFilter] = useState<"all" | GuardianRelationship>(
    "all",
  );
  const [confirmKey, setConfirmKey] = useState<string | null>(null);

  const query = search.trim().toLowerCase();
  const rows = links
    .map((link) => ({
      link,
      guardian: guardians.find((g) => g.id === link.guardianId),
      student: students.find((s) => s.id === link.studentId),
    }))
    .filter(({ link, guardian, student }) => {
      if (relFilter !== "all" && link.relationship !== relFilter) return false;
      if (!query) return true;
      const haystack = [
        guardian?.name,
        guardian?.email,
        student?.name,
        student?.email,
        link.relationship,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

  const handleUnlink = (guardianId: string, studentId: string) => {
    adminUnlinkParentFromChild(guardianId, studentId);
    setConfirmKey(null);
    onUnlinked();
  };

  return (
    <section className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.existingHeading} ({links.length})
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
              setRelFilter(e.target.value as "all" | GuardianRelationship)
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

      {links.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
          {copy.noExistingLinks}
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
          {copy.noMatchingLinks}
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--sn-border)]">
          <div className="divide-y divide-[var(--sn-border)] md:hidden">
            {rows.map(({ link, guardian, student }) => {
              const rowKey = `${link.guardianId}:${link.studentId}`;
              const confirming = confirmKey === rowKey;
              return (
                <div key={rowKey} className="space-y-2 p-4 text-sm">
                  <p className="font-extrabold text-[var(--sn-text-main)]">
                    {guardian?.name ?? link.guardianId}
                    <span className="ml-2 text-xs font-medium text-[var(--sn-text-secondary)]">
                      {guardian?.email ?? ""}
                    </span>
                  </p>
                  <p className="text-xs text-[var(--sn-text-secondary)]">
                    Child:{" "}
                    <span className="font-bold text-[var(--sn-text-main)]">
                      {student?.name ?? link.studentId}
                    </span>
                    {student
                      ? ` · ${formatGrade("en", student.grade)} · ${formatMedium("en", student.medium)}`
                      : ""}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold capitalize text-[var(--sn-primary)]">
                      {link.relationship}
                    </span>
                    {confirming ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleUnlink(link.guardianId, link.studentId)
                          }
                          className="min-h-11 rounded-xl bg-rose-700 px-3 text-xs font-bold text-white"
                        >
                          {copy.confirmUnlinkBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmKey(null)}
                          className="min-h-11 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold"
                        >
                          {copy.cancelBtn}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmKey(rowKey)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:border-rose-300 hover:text-rose-800"
                      >
                        <Unlink className="h-3.5 w-3.5" aria-hidden />
                        <span>{copy.unlinkBtn}</span>
                      </button>
                    )}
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
                {rows.map(({ link, guardian, student }) => {
                  const rowKey = `${link.guardianId}:${link.studentId}`;
                  const confirming = confirmKey === rowKey;
                  return (
                    <tr
                      key={rowKey}
                      data-testid={`admin-existing-link-${link.guardianId}-${link.studentId}`}
                      className="align-middle hover:bg-[var(--sn-cream)]/40"
                    >
                      <td className="px-4 py-3">
                        <p className="font-bold text-[var(--sn-text-main)]">
                          {guardian?.name ?? link.guardianId}
                        </p>
                        <p className="text-xs text-[var(--sn-text-muted)]">
                          {guardian?.email ?? "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[var(--sn-text-main)]">
                          {student?.name ?? link.studentId}
                        </p>
                        <p className="text-xs text-[var(--sn-text-muted)]">
                          {student
                            ? `${student.email} · ${formatGrade("en", student.grade)} · ${formatMedium("en", student.medium)}`
                            : "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[var(--sn-olive)] px-3 py-1 text-xs font-bold capitalize text-[var(--sn-primary)]">
                          {link.relationship}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {confirming ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              data-testid={`admin-confirm-unlink-${link.guardianId}-${link.studentId}`}
                              onClick={() =>
                                handleUnlink(link.guardianId, link.studentId)
                              }
                              className="min-h-11 rounded-xl bg-rose-700 px-3 text-xs font-bold text-white hover:bg-rose-800"
                            >
                              {copy.confirmUnlinkBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmKey(null)}
                              className="min-h-11 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)]"
                            >
                              {copy.cancelBtn}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            data-testid={`admin-unlink-${link.guardianId}-${link.studentId}`}
                            onClick={() => setConfirmKey(rowKey)}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:border-rose-300 hover:text-rose-800"
                          >
                            <Unlink className="h-3.5 w-3.5" aria-hidden />
                            <span>{copy.unlinkBtn}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
