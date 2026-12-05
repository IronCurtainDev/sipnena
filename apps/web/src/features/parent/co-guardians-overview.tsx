import { useState } from "react";
import { CheckCircle2, Clock, Flag, ShieldCheck, Users } from "lucide-react";
import {
  getCoGuardiansAcrossChildren,
  maskGuardianEmail,
  type ParentGuardianAccount,
  type ParentGuardianLink,
  type ParentGuardianReport,
} from "@/data/parent-guardian-links";
import { GUARDIAN_ISSUE_REASON_LABELS } from "@/data/parent-guardian-reports";
import { formatDate } from "@/lib/format";
import {
  ParentGuardianReportModal,
  type GuardianReportTarget,
} from "./guardian-report-modal";
import type { ParentCopy } from "./strings";

interface Props {
  guardianId: string;
  linkedChildren: Array<{ id: string; name: string }>;
  guardians: ParentGuardianAccount[];
  links: ParentGuardianLink[];
  reports: ParentGuardianReport[];
  copy: ParentCopy;
  onReportSubmitted: () => void;
}

export function ParentCoGuardiansOverview({
  guardianId,
  linkedChildren,
  guardians,
  links,
  reports,
  copy,
  onReportSubmitted,
}: Props) {
  const [reportTarget, setReportTarget] = useState<GuardianReportTarget | null>(
    null,
  );

  if (linkedChildren.length === 0) return null;

  const coGuardians = getCoGuardiansAcrossChildren(
    guardians,
    links,
    linkedChildren,
    guardianId,
  );
  const myReports = reports.filter((r) => r.reporterGuardianId === guardianId);

  return (
    <section
      data-testid="parent-co-guardians-overview"
      className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[var(--sn-primary)]" aria-hidden />
            <h3 className="text-lg font-extrabold text-[var(--sn-text-main)]">
              Other Parents &amp; Guardians With Access
            </h3>
          </div>
          <p className="text-sm text-[var(--sn-text-secondary)]">
            Only adults linked to your own children are listed here. If you do
            not recognize someone or spot wrong details, report it to school
            admin immediately.
          </p>
        </div>

        <button
          type="button"
          data-testid="parent-report-general-issue"
          onClick={() =>
            setReportTarget({
              studentId: linkedChildren[0]!.id,
              studentName: linkedChildren[0]!.name,
              targetGuardianId: null,
              targetGuardianName: "",
            })
          }
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-900 hover:bg-rose-100"
        >
          <Flag className="h-4 w-4" aria-hidden />
          <span>Report an access issue</span>
        </button>
      </div>

      {coGuardians.length === 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
          <ShieldCheck
            className="h-5 w-5 shrink-0 text-emerald-700"
            aria-hidden
          />
          <p className="font-semibold">
            Only your parent account currently has access to your linked
            children.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {coGuardians.map(({ guardian, sharedChildren }) => (
            <article
              key={guardian.id}
              data-testid={`parent-co-guardian-card-${guardian.id}`}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--sn-primary)] text-xs font-extrabold text-white">
                    {guardian.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[var(--sn-text-main)]">
                      {guardian.name}
                    </p>
                    <p className="truncate text-xs text-[var(--sn-text-secondary)]">
                      {maskGuardianEmail(guardian.email)}
                    </p>
                  </div>
                </div>

                <ul className="space-y-2">
                  {sharedChildren.map((shared) => (
                    <li
                      key={`${guardian.id}-${shared.studentId}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-[var(--sn-text-main)]">
                          {shared.studentName}
                        </p>
                        <p className="text-xs font-semibold text-[var(--sn-primary)]">
                          {copy.relationship[shared.relationship]}
                        </p>
                      </div>
                      <button
                        type="button"
                        data-testid={`parent-report-guardian-${guardian.id}-${shared.studentId}`}
                        onClick={() =>
                          setReportTarget({
                            studentId: shared.studentId,
                            studentName: shared.studentName,
                            targetGuardianId: guardian.id,
                            targetGuardianName: guardian.name,
                            targetRelationshipLabel:
                              copy.relationship[shared.relationship],
                          })
                        }
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-900 hover:bg-rose-100"
                      >
                        <Flag className="h-3.5 w-3.5" aria-hidden />
                        <span>Report issue</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      )}

      {myReports.length > 0 ? (
        <div
          data-testid="parent-guardian-reports-list"
          className="space-y-2.5 border-t border-[var(--sn-border)] pt-4"
        >
          <h4 className="text-sm font-extrabold text-[var(--sn-text-main)]">
            Your submitted access reports ({myReports.length})
          </h4>
          <ul className="space-y-2">
            {myReports.map((r) => (
              <li
                key={r.id}
                data-testid={`parent-guardian-report-${r.id}`}
                className="space-y-1.5 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-extrabold text-[var(--sn-text-main)]">
                    {r.targetGuardianName
                      ? `${r.targetGuardianName} · ${r.studentName}`
                      : r.studentName}{" "}
                    — {GUARDIAN_ISSUE_REASON_LABELS[r.reason]}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-extrabold ${
                      r.status === "open"
                        ? "bg-amber-100 text-amber-950"
                        : r.status === "resolved"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-slate-200 text-slate-800"
                    }`}
                  >
                    {r.status === "open" ? (
                      <Clock className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                    )}
                    <span>
                      {r.status === "open"
                        ? "Under admin review"
                        : r.status === "resolved"
                          ? "Resolved"
                          : "Closed"}
                    </span>
                  </span>
                </div>
                <p className="text-[var(--sn-text-secondary)]">
                  “{r.details}” · Sent {formatDate(r.createdAt)}
                </p>
                {r.resolutionNote ? (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-950">
                    <span className="font-extrabold">Admin response: </span>
                    {r.resolutionNote}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {reportTarget ? (
        <ParentGuardianReportModal
          reporterGuardianId={guardianId}
          linkedChildren={linkedChildren}
          target={reportTarget}
          onClose={() => setReportTarget(null)}
          onSubmitted={onReportSubmitted}
        />
      ) : null}
    </section>
  );
}
