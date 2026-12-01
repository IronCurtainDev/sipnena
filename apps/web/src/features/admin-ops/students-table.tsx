import { AlertTriangle, CheckCircle2, Eye } from "lucide-react";
import type { StudentAccount } from "@/data/courses";
import { formatDate } from "@/lib/format";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { StudentSummary } from "./student-overview";
import type { AdminStudentsCopy } from "./students-strings";

export interface StudentRow {
  student: StudentAccount;
  summary: StudentSummary;
}

function RiskBadge({
  copy,
  atRisk,
}: {
  copy: AdminStudentsCopy;
  atRisk: boolean;
}) {
  return atRisk ? (
    <span
      title={copy.riskHint}
      className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950"
    >
      <AlertTriangle className="h-3.5 w-3.5" />
      {copy.statusAtRisk}
    </span>
  ) : (
    <span
      title={copy.onTrackHint}
      className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900"
    >
      <CheckCircle2 className="h-3.5 w-3.5" />
      {copy.statusOnTrack}
    </span>
  );
}

function Progress({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="text-[var(--sn-text-muted)]">—</span>;
  }
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-[var(--sn-primary)]"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs font-bold text-[var(--sn-text-secondary)]">
        {value}%
      </span>
    </div>
  );
}

function ViewButton({
  copy,
  onClick,
  id,
}: {
  copy: AdminStudentsCopy;
  onClick: () => void;
  id: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={`admin-student-view-${id}`}
      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-cream)]"
    >
      <Eye className="h-3.5 w-3.5" />
      <span>{copy.viewBtn}</span>
    </button>
  );
}

export function StudentsTable({
  copy,
  lang,
  rows,
  onView,
}: {
  copy: AdminStudentsCopy;
  lang: AppLanguage;
  rows: StudentRow[];
  onView: (student: StudentAccount) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)]">
      <div className="divide-y divide-[var(--sn-border)] md:hidden">
        {rows.map(({ student, summary }) => (
          <div
            key={student.id}
            data-testid={`admin-student-row-mobile-${student.id}`}
            className="flex items-start gap-3 p-4"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--sn-primary)] text-xs font-extrabold text-white">
              {student.avatarInitials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-[var(--sn-text-main)]">
                {student.name}
              </p>
              <p className="truncate text-xs text-[var(--sn-text-muted)]">
                {student.email}
              </p>
              <p className="mt-0.5 text-xs text-[var(--sn-text-secondary)]">
                {formatGrade(lang, student.grade)} ·{" "}
                {formatMedium(lang, student.medium)}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <RiskBadge copy={copy} atRisk={summary.atRisk} />
                <Progress value={summary.progress} />
              </div>
            </div>
            <ViewButton
              copy={copy}
              id={`mobile-${student.id}`}
              onClick={() => onView(student)}
            />
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-[var(--sn-border)] bg-[var(--sn-cream)]/60 text-xs font-bold uppercase tracking-wide text-[var(--sn-text-muted)]">
            <tr>
              <th className="px-4 py-3">{copy.colStudent}</th>
              <th className="px-4 py-3">{copy.colGradeMedium}</th>
              <th className="px-4 py-3 text-center">{copy.colClasses}</th>
              <th className="px-4 py-3">{copy.colProgress}</th>
              <th className="px-4 py-3">{copy.colLastActive}</th>
              <th className="px-4 py-3">{copy.colStatus}</th>
              <th className="px-4 py-3 text-right">
                <span className="sr-only">{copy.colStudent}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--sn-border)]">
            {rows.map(({ student, summary }) => (
              <tr
                key={student.id}
                data-testid={`admin-student-row-${student.id}`}
                className="align-middle transition hover:bg-[var(--sn-cream)]/50"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--sn-primary)] text-xs font-extrabold text-white">
                      {student.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[var(--sn-text-main)]">
                        {student.name}
                      </p>
                      <p className="truncate text-xs text-[var(--sn-text-muted)]">
                        {student.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[var(--sn-text-secondary)]">
                  <span className="font-semibold">
                    {formatGrade(lang, student.grade)}
                  </span>
                  <span className="block text-xs">
                    {formatMedium(lang, student.medium)}
                  </span>
                </td>
                <td className="px-4 py-3 text-center font-bold text-[var(--sn-text-secondary)]">
                  {summary.classes}
                </td>
                <td className="px-4 py-3">
                  <Progress value={summary.progress} />
                </td>
                <td className="px-4 py-3 text-xs text-[var(--sn-text-muted)]">
                  {summary.lastActive
                    ? formatDate(summary.lastActive)
                    : copy.neverActive}
                </td>
                <td className="px-4 py-3">
                  <RiskBadge copy={copy} atRisk={summary.atRisk} />
                </td>
                <td className="px-4 py-3 text-right">
                  <ViewButton
                    copy={copy}
                    id={student.id}
                    onClick={() => onView(student)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
