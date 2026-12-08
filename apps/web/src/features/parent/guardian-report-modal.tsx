import { useEffect, useState } from "react";
import { AlertCircle, Flag, X } from "lucide-react";
import { ParentGuardianMutationError } from "@/data/parent-guardian-mutations";
import {
  createGuardianIssueReport,
  GUARDIAN_ISSUE_REASON_LABELS,
} from "@/data/parent-guardian-reports";
import type { GuardianIssueReason } from "@/data/parent-link-types";

export interface GuardianReportTarget {
  studentId: string;
  studentName: string;
  targetGuardianId: string | null;
  targetGuardianName: string;
  targetRelationshipLabel?: string;
}

interface Props {
  reporterGuardianId: string;
  linkedChildren: Array<{ id: string; name: string }>;
  target: GuardianReportTarget;
  onClose: () => void;
  onSubmitted: () => void;
}

const REASON_OPTIONS: GuardianIssueReason[] = [
  "unrecognized-person",
  "remove-access",
  "wrong-relationship",
  "privacy-concern",
  "other",
];

export function ParentGuardianReportModal({
  reporterGuardianId,
  linkedChildren,
  target,
  onClose,
  onSubmitted,
}: Props) {
  const [studentId, setStudentId] = useState(
    target.studentId || linkedChildren[0]?.id || "",
  );
  const [reason, setReason] = useState<GuardianIssueReason>(
    target.targetGuardianId ? "unrecognized-person" : "privacy-concern",
  );
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const activeChild =
    linkedChildren.find((c) => c.id === studentId) ??
    (target.studentId
      ? { id: target.studentId, name: target.studentName }
      : undefined);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guardian-report-modal-title"
      data-testid="parent-guardian-report-modal"
    >
      <div className="w-full max-w-lg rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-100 text-rose-800">
              <Flag className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2
                id="guardian-report-modal-title"
                className="text-lg font-extrabold text-[var(--nl-text-main)]"
              >
                Report guardian or access issue
              </h2>
              <p className="text-xs text-[var(--nl-text-secondary)]">
                Sent privately to school admin for immediate review.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--nl-border)] text-[var(--nl-text-secondary)] hover:bg-[var(--nl-surface-muted)]"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            if (!activeChild) {
              setError("Select one of your linked children.");
              return;
            }
            try {
              createGuardianIssueReport({
                reporterGuardianId,
                studentId: activeChild.id,
                studentName: activeChild.name,
                targetGuardianId: target.targetGuardianId,
                targetGuardianName: target.targetGuardianName,
                reason,
                details,
              });
              onSubmitted();
              onClose();
            } catch (err) {
              setError(
                err instanceof ParentGuardianMutationError
                  ? err.message
                  : "Could not submit report.",
              );
            }
          }}
        >
          {target.targetGuardianId ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs text-rose-950">
              <p className="font-extrabold">
                Person reported: {target.targetGuardianName}
                {target.targetRelationshipLabel
                  ? ` (${target.targetRelationshipLabel})`
                  : ""}
              </p>
              <p className="mt-0.5 text-rose-900">
                Linked child: {target.studentName}
              </p>
            </div>
          ) : linkedChildren.length > 1 ? (
            <label className="block space-y-1.5">
              <span className="text-sm font-bold text-[var(--nl-text-main)]">
                Which child is this about?
              </span>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                data-testid="parent-report-child-select"
                className="h-12 w-full rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3.5 text-sm text-[var(--nl-text-main)]"
              >
                {linkedChildren.map((child) => (
                  <option key={child.id} value={child.id}>
                    {child.name}
                  </option>
                ))}
              </select>
            </label>
          ) : activeChild ? (
            <p className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] px-3.5 py-2.5 text-xs font-bold text-[var(--nl-text-main)]">
              Child: {activeChild.name}
            </p>
          ) : null}

          <label className="block space-y-1.5">
            <span className="text-sm font-bold text-[var(--nl-text-main)]">
              What is the issue?
            </span>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as GuardianIssueReason)}
              data-testid="parent-report-reason"
              className="h-12 w-full rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3.5 text-sm text-[var(--nl-text-main)]"
            >
              {REASON_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {GUARDIAN_ISSUE_REASON_LABELS[opt]}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-bold text-[var(--nl-text-main)]">
              Tell school admin what happened
            </span>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              required
              placeholder="Explain why this access should be reviewed or removed, and include a phone number if staff should call you."
              data-testid="parent-report-details"
              className="w-full rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3.5 py-3 text-sm text-[var(--nl-text-main)]"
            />
          </label>

          {error ? (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-12 items-center rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-5 text-sm font-bold text-[var(--nl-text-main)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="parent-report-submit"
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-rose-700 px-5 text-sm font-bold text-white hover:bg-rose-800"
            >
              <Flag className="h-4 w-4" aria-hidden />
              <span>Send report to admin</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
