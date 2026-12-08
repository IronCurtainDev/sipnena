import type {
  AdminParentLink,
  AdminParentLinkRequest,
  AdminStudent,
} from "@repo/contracts";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Phone,
  Sparkles,
  XCircle,
} from "lucide-react";
import { formatDate } from "@/lib/format";
import { formatMedium } from "@/lib/i18n-common";
import { matchStudentForRequest } from "./parent-links-match";
import { AdminParentLinkRejectBox } from "./parent-links-reject-box";
import type { AdminParentLinksCopy } from "./parent-links-strings";

interface CardProps {
  request: AdminParentLinkRequest;
  tab: "pending" | "linked" | "rejected";
  students: AdminStudent[];
  links: AdminParentLink[];
  copy: AdminParentLinksCopy;
  selectedStudentId: string | undefined;
  isRejecting: boolean;
  rejectReason: string;
  canApprove: boolean;
  canReject: boolean;
  busy: boolean;
  onSelectStudent: (studentId: string) => void;
  onToggleReject: () => void;
  onRejectReasonChange: (reason: string) => void;
  onApprove: (studentUserId: string) => void;
  onConfirmReject: () => void;
  onNeedStudent: () => void;
}

export function AdminParentLinkRequestCard({
  request: r,
  tab,
  students,
  links,
  copy,
  selectedStudentId,
  isRejecting,
  rejectReason,
  canApprove,
  canReject,
  busy,
  onSelectStudent,
  onToggleReject,
  onRejectReasonChange,
  onApprove,
  onConfirmReject,
  onNeedStudent,
}: CardProps) {
  const match = matchStudentForRequest(r, students);
  const chosenStudentId = selectedStudentId ?? match.studentId;
  const alreadyLinked = Boolean(
    chosenStudentId &&
    links.some(
      (l) =>
        l.guardianUserId === r.guardianUserId &&
        l.studentUserId === chosenStudentId,
    ),
  );

  return (
    <li
      className="space-y-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] p-4"
      data-testid={`admin-pending-link-${r.id}`}
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--nl-primary)] text-xs font-extrabold text-white">
              {r.guardianInitials}
            </span>
            <div>
              <p className="text-sm font-extrabold text-[var(--nl-text-main)]">
                {r.guardianName}
                <span className="ml-2 font-medium text-[var(--nl-text-secondary)]">
                  ({r.guardianEmail})
                </span>
              </p>
              <p className="flex flex-wrap items-center gap-2 text-xs text-[var(--nl-text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  Sent {formatDate(r.createdAt)}
                </span>
                {r.contactPhone ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--nl-text-main)]">
                    <Phone className="h-3.5 w-3.5" aria-hidden />
                    {r.contactPhone}
                  </span>
                ) : null}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-[var(--nl-text-main)]">
                Child: {r.childName}
              </span>
              <span className="rounded-full bg-[var(--nl-olive)] px-2.5 py-0.5 font-bold capitalize text-[var(--nl-primary)]">
                {r.relationship}
              </span>
              {r.childGrade ? (
                <span className="rounded-full bg-[var(--nl-olive)] px-2.5 py-0.5 font-bold text-[var(--nl-text-main)]">
                  Grade {r.childGrade}
                </span>
              ) : null}
              {r.childMedium ? (
                <span className="rounded-full bg-[var(--nl-olive)] px-2.5 py-0.5 font-bold text-[var(--nl-text-main)]">
                  {formatMedium("en", r.childMedium)}
                </span>
              ) : null}
              {tab === "pending" ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                    match.matchKind === "none"
                      ? "bg-amber-100 text-amber-950"
                      : "bg-emerald-100 text-emerald-900"
                  }`}
                >
                  {match.matchKind === "none" ? (
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden />
                  )}
                  <span>
                    {match.matchKind === "exact-email"
                      ? copy.matchExactEmail
                      : match.matchKind === "exact-name"
                        ? copy.matchExactName
                        : copy.matchManual}
                  </span>
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-[var(--nl-text-secondary)]">
              Student login email:{" "}
              <span className="font-semibold text-[var(--nl-text-main)]">
                {r.childEmail ?? "Not provided"}
              </span>
            </p>
            {r.note ? (
              <p className="mt-1 text-[var(--nl-text-secondary)]">
                Note: “{r.note}”
              </p>
            ) : null}
          </div>
        </div>

        {tab === "pending" ? (
          canApprove || canReject ? (
            <div className="flex flex-col gap-2 xl:min-w-[340px]">
              {canApprove ? (
                <select
                  aria-label={`Match student for ${r.childName}`}
                  data-testid={`admin-pending-select-${r.id}`}
                  value={chosenStudentId}
                  onChange={(e) => onSelectStudent(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-xs font-semibold text-[var(--nl-text-main)]"
                >
                  <option value="">{copy.matchStudentPlaceholder}</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · G{s.grade} · {formatMedium("en", s.medium)} (
                      {s.email})
                    </option>
                  ))}
                </select>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                {canApprove ? (
                  <button
                    type="button"
                    disabled={busy}
                    data-testid={`admin-pending-approve-${r.id}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--nl-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
                    onClick={() => {
                      if (!chosenStudentId) {
                        onNeedStudent();
                        return;
                      }
                      onApprove(chosenStudentId);
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden />
                    <span>{busy ? "Saving…" : copy.approveBtn}</span>
                  </button>
                ) : null}
                {canReject ? (
                  <button
                    type="button"
                    disabled={busy}
                    data-testid={`admin-pending-reject-${r.id}`}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-xs font-bold text-[var(--nl-text-main)] hover:border-rose-300 hover:text-rose-800 disabled:opacity-50"
                    onClick={onToggleReject}
                  >
                    <XCircle className="h-4 w-4" aria-hidden />
                    <span>{copy.rejectBtn}</span>
                  </button>
                ) : null}
              </div>

              {alreadyLinked ? (
                <p className="text-xs font-bold text-emerald-800">
                  {copy.alreadyLinkedBadge} — approving will mark this request
                  as linked.
                </p>
              ) : null}
            </div>
          ) : null
        ) : (
          <div className="shrink-0 text-right text-xs">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-extrabold ${
                tab === "linked"
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-rose-100 text-rose-900"
              }`}
            >
              {tab === "linked" ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              ) : (
                <XCircle className="h-3.5 w-3.5" aria-hidden />
              )}
              <span>
                {tab === "linked"
                  ? r.matchedStudentName
                    ? `Linked to ${r.matchedStudentName}`
                    : "Linked"
                  : "Rejected"}
              </span>
            </span>
            {r.resolvedAt ? (
              <p className="mt-1 text-[var(--nl-text-muted)]">
                {formatDate(r.resolvedAt)}
              </p>
            ) : null}
          </div>
        )}
      </div>

      {tab === "rejected" && r.rejectionReason ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-950">
          <span className="font-extrabold">Reason sent: </span>
          {r.rejectionReason}
        </p>
      ) : null}

      {tab === "pending" && isRejecting && canReject ? (
        <AdminParentLinkRejectBox
          requestId={r.id}
          reason={rejectReason}
          pending={busy}
          copy={copy}
          onReasonChange={onRejectReasonChange}
          onConfirm={onConfirmReject}
          onCancel={onToggleReject}
        />
      ) : null}
    </li>
  );
}
