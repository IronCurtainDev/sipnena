import { useState } from "react";
import { CheckCircle2, Clock, Flag, Unlink, XCircle } from "lucide-react";
import {
  getLinkForGuardianChild,
  type ParentGuardianAccount,
  type ParentGuardianLink,
  type ParentGuardianReport,
} from "@/data/parent-guardian-links";
import {
  adminResolveGuardianReport,
  GUARDIAN_ISSUE_REASON_LABELS,
} from "@/data/parent-guardian-reports";
import { formatDate } from "@/lib/format";

interface Props {
  reports: ParentGuardianReport[];
  links: ParentGuardianLink[];
  guardians: ParentGuardianAccount[];
  onResolved: (message: string) => void;
}

export function AdminParentLinkReports({
  reports,
  links,
  guardians,
  onResolved,
}: Props) {
  const [tab, setTab] = useState<"open" | "closed">("open");
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const openList = reports.filter((r) => r.status === "open");
  const closedList = reports.filter((r) => r.status !== "open");
  const visible = tab === "open" ? openList : closedList;

  if (reports.length === 0) return null;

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
            Open ({openList.length})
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
            Resolved ({closedList.length})
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-5 text-center text-sm text-[var(--sn-text-secondary)]">
          {tab === "open"
            ? "No open guardian access reports."
            : "No resolved reports yet."}
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((r) => {
            const reporter = guardians.find(
              (g) => g.id === r.reporterGuardianId,
            );
            const target = r.targetGuardianId
              ? guardians.find((g) => g.id === r.targetGuardianId)
              : undefined;
            const targetStillLinked = Boolean(
              r.targetGuardianId &&
              getLinkForGuardianChild(links, r.targetGuardianId, r.studentId),
            );
            const note = notesById[r.id] ?? "";

            return (
              <li
                key={r.id}
                data-testid={`admin-guardian-report-${r.id}`}
                className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/40 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-950">
                        {GUARDIAN_ISSUE_REASON_LABELS[r.reason]}
                      </span>
                      <span className="text-xs font-bold text-[var(--sn-text-secondary)]">
                        Child: {r.studentName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--sn-text-muted)]">
                        <Clock className="h-3.5 w-3.5" aria-hidden />
                        {formatDate(r.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-[var(--sn-text-main)]">
                      Reported by: {reporter?.name ?? r.reporterGuardianId}
                      <span className="ml-1.5 font-medium text-[var(--sn-text-secondary)]">
                        ({reporter?.email ?? "No email"})
                      </span>
                    </p>
                    {r.targetGuardianName ? (
                      <p className="text-xs font-semibold text-rose-950">
                        Reported guardian: {r.targetGuardianName}
                        {target?.email ? ` (${target.email})` : ""}
                      </p>
                    ) : null}
                    <p className="rounded-xl border border-[var(--sn-border)] bg-white px-3 py-2 text-xs text-[var(--sn-text-main)]">
                      “{r.details}”
                    </p>
                  </div>

                  {r.status !== "open" ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                        r.status === "resolved"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-slate-200 text-slate-800"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      <span>
                        {r.status === "resolved" ? "Resolved" : "Dismissed"}
                      </span>
                    </span>
                  ) : null}
                </div>

                {r.status === "open" ? (
                  <div className="space-y-2.5 border-t border-rose-200/80 pt-3">
                    <input
                      type="text"
                      value={note}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [r.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional response shown to the reporting parent (e.g., Access removed after verification)"
                      data-testid={`admin-report-note-${r.id}`}
                      className="h-11 w-full rounded-xl border border-[var(--sn-border)] bg-white px-3 text-xs text-[var(--sn-text-main)]"
                    />
                    <div className="flex flex-wrap gap-2">
                      {targetStillLinked ? (
                        <button
                          type="button"
                          data-testid={`admin-report-unlink-${r.id}`}
                          onClick={() => {
                            adminResolveGuardianReport({
                              reportId: r.id,
                              status: "resolved",
                              resolutionNote:
                                note.trim() ||
                                `${r.targetGuardianName} was unlinked from ${r.studentName}.`,
                              unlinkTarget: true,
                            });
                            onResolved(
                              "Guardian unlinked and report marked resolved.",
                            );
                          }}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800"
                        >
                          <Unlink className="h-4 w-4" aria-hidden />
                          <span>Unlink guardian &amp; resolve</span>
                        </button>
                      ) : null}
                      <button
                        type="button"
                        data-testid={`admin-report-resolve-${r.id}`}
                        onClick={() => {
                          adminResolveGuardianReport({
                            reportId: r.id,
                            status: "resolved",
                            resolutionNote:
                              note.trim() ||
                              "Reviewed and resolved by school admin.",
                          });
                          onResolved("Report marked resolved.");
                        }}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--sn-primary-hover)]"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                        <span>Mark resolved</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`admin-report-dismiss-${r.id}`}
                        onClick={() => {
                          adminResolveGuardianReport({
                            reportId: r.id,
                            status: "dismissed",
                            resolutionNote:
                              note.trim() ||
                              "Verified with school records; no change required.",
                          });
                          onResolved("Report dismissed.");
                        }}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-white px-4 text-xs font-bold text-[var(--sn-text-main)]"
                      >
                        <XCircle className="h-4 w-4" aria-hidden />
                        <span>Dismiss</span>
                      </button>
                    </div>
                  </div>
                ) : r.resolutionNote ? (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-950">
                    <span className="font-extrabold">Admin response: </span>
                    {r.resolutionNote}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
