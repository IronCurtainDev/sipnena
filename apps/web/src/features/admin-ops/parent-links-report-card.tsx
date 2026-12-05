import type { AdminGuardianReport } from "@repo/contracts";
import { CheckCircle2, Clock, Unlink, XCircle } from "lucide-react";
import { formatDate } from "@/lib/format";
import { GUARDIAN_ISSUE_REASON_LABELS } from "./parent-links-strings";

interface Props {
  report: AdminGuardianReport;
  note: string;
  canResolve: boolean;
  canDismiss: boolean;
  canUnlink: boolean;
  busy: boolean;
  onNoteChange: (note: string) => void;
  onResolve: (unlinkTarget: boolean) => void;
  onDismiss: () => void;
}

export function AdminGuardianReportCard({
  report: r,
  note,
  canResolve,
  canDismiss,
  canUnlink,
  busy,
  onNoteChange,
  onResolve,
  onDismiss,
}: Props) {
  return (
    <li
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
            Reported by: {r.reporterName}
            <span className="ml-1.5 font-medium text-[var(--sn-text-secondary)]">
              ({r.reporterEmail})
            </span>
          </p>
          {r.targetGuardianName ? (
            <p className="text-xs font-semibold text-rose-950">
              Reported guardian: {r.targetGuardianName}
              {r.targetGuardianEmail ? ` (${r.targetGuardianEmail})` : ""}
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
                : "bg-[var(--sn-olive)] text-[var(--sn-text-main)]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            <span>{r.status === "resolved" ? "Resolved" : "Dismissed"}</span>
          </span>
        ) : null}
      </div>

      {r.status === "open" && (canResolve || canDismiss) ? (
        <div className="space-y-2.5 border-t border-rose-200/80 pt-3">
          <input
            type="text"
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="Optional response shown to the reporting parent (e.g., Access removed after verification)"
            data-testid={`admin-report-note-${r.id}`}
            className="h-11 w-full rounded-xl border border-[var(--sn-border)] bg-white px-3 text-xs text-[var(--sn-text-main)]"
          />
          <div className="flex flex-wrap gap-2">
            {r.targetStillLinked && canResolve && canUnlink ? (
              <button
                type="button"
                disabled={busy}
                data-testid={`admin-report-unlink-${r.id}`}
                onClick={() => onResolve(true)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50"
              >
                <Unlink className="h-4 w-4" aria-hidden />
                <span>Unlink guardian &amp; resolve</span>
              </button>
            ) : null}
            {canResolve ? (
              <button
                type="button"
                disabled={busy}
                data-testid={`admin-report-resolve-${r.id}`}
                onClick={() => onResolve(false)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--sn-primary-hover)] disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                <span>Mark resolved</span>
              </button>
            ) : null}
            {canDismiss ? (
              <button
                type="button"
                disabled={busy}
                data-testid={`admin-report-dismiss-${r.id}`}
                onClick={onDismiss}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-white px-4 text-xs font-bold text-[var(--sn-text-main)] disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" aria-hidden />
                <span>Dismiss</span>
              </button>
            ) : null}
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
}
