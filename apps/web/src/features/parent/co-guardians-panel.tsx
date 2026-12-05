import { useState } from "react";
import { Flag, ShieldCheck, User } from "lucide-react";
import {
  getCoGuardiansForChild,
  maskGuardianEmail,
  type ParentGuardianAccount,
  type ParentGuardianLink,
} from "@/data/parent-guardian-links";
import {
  ParentGuardianReportModal,
  type GuardianReportTarget,
} from "./guardian-report-modal";
import type { ParentCopy } from "./strings";

interface CoGuardiansPanelProps {
  studentId: string;
  studentName: string;
  guardianId: string;
  guardians: ParentGuardianAccount[];
  links: ParentGuardianLink[];
  copy: ParentCopy;
  /** When true, render as an inner block under identity (no outer card). */
  embedded?: boolean;
  onReportSubmitted?: () => void;
}

export function ParentCoGuardiansPanel({
  studentId,
  studentName,
  guardianId,
  guardians,
  links,
  copy,
  embedded = false,
  onReportSubmitted,
}: CoGuardiansPanelProps) {
  const [reportTarget, setReportTarget] = useState<GuardianReportTarget | null>(
    null,
  );
  const others = getCoGuardiansForChild(
    guardians,
    links,
    studentId,
    guardianId,
  );

  const body = (
    <>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--sn-text-secondary)]">
          {copy.alsoLinkedHeading}
        </p>
        <button
          type="button"
          data-testid="parent-child-report-general"
          onClick={() =>
            setReportTarget({
              studentId,
              studentName,
              targetGuardianId: null,
              targetGuardianName: "",
            })
          }
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-900 hover:bg-rose-100"
        >
          <Flag className="h-3.5 w-3.5" aria-hidden />
          <span>Report access issue</span>
        </button>
      </div>

      {others.length === 0 ? (
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-900">
          <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden />
          <span>Only your parent account is linked to {studentName}.</span>
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2.5">
          {others.map(({ guardian, relationship }) => {
            const relLabel = copy.relationship[relationship];
            return (
              <li
                key={guardian.id}
                className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] px-3 py-2"
              >
                <span className="inline-flex items-center gap-1.5">
                  <User
                    className="h-4 w-4 text-[var(--sn-text-secondary)]"
                    aria-hidden
                  />
                  <span className="text-sm font-bold text-[var(--sn-text-main)]">
                    {guardian.name}
                  </span>
                  <span className="text-xs font-medium text-[var(--sn-text-secondary)]">
                    · {relLabel} · {maskGuardianEmail(guardian.email)}
                  </span>
                </span>
                <button
                  type="button"
                  data-testid={`parent-child-report-guardian-${guardian.id}`}
                  onClick={() =>
                    setReportTarget({
                      studentId,
                      studentName,
                      targetGuardianId: guardian.id,
                      targetGuardianName: guardian.name,
                      targetRelationshipLabel: relLabel,
                    })
                  }
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-900 hover:bg-rose-100"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden />
                  <span>Report</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {reportTarget ? (
        <ParentGuardianReportModal
          reporterGuardianId={guardianId}
          linkedChildren={[{ id: studentId, name: studentName }]}
          target={reportTarget}
          onClose={() => setReportTarget(null)}
          onSubmitted={() => onReportSubmitted?.()}
        />
      ) : null}
    </>
  );

  if (embedded) {
    return (
      <div
        className="mt-2 border-t border-[var(--sn-border)] pt-4"
        data-testid="parent-co-guardians"
      >
        {body}
      </div>
    );
  }

  return (
    <section
      className="rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs"
      data-testid="parent-co-guardians"
    >
      {body}
    </section>
  );
}
