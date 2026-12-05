import type { AdminStudent } from "@repo/contracts";
import { Ban, Check, CheckCircle2, Eye, Pencil } from "lucide-react";
import { formatDate } from "@/lib/format";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AdminStudentsCopy } from "./students-strings";

function StatusBadge({
  copy,
  active,
}: {
  copy: AdminStudentsCopy;
  active: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
        active
          ? "bg-emerald-100 text-emerald-900"
          : "bg-slate-200 text-slate-700"
      }`}
    >
      {active ? (
        <CheckCircle2 className="h-3.5 w-3.5" />
      ) : (
        <Ban className="h-3.5 w-3.5" />
      )}
      {active ? copy.statusActive : copy.statusDisabled}
    </span>
  );
}

function StudentRowActions({
  copy,
  student,
  idSuffix,
  canGet,
  canUpdate,
  canDisable,
  canEnable,
  busy,
  onView,
  onEdit,
  onToggleStatus,
}: {
  copy: AdminStudentsCopy;
  student: AdminStudent;
  idSuffix: string;
  canGet: boolean;
  canUpdate: boolean;
  canDisable: boolean;
  canEnable: boolean;
  busy: boolean;
  onView: (student: AdminStudent) => void;
  onEdit: (student: AdminStudent) => void;
  onToggleStatus: (student: AdminStudent) => void;
}) {
  const active = student.status === "active";
  const canToggle = active ? canDisable : canEnable;
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {canGet ? (
        <button
          type="button"
          onClick={() => onView(student)}
          data-testid={`admin-student-view-${idSuffix}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-cream)]"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{copy.viewBtn}</span>
        </button>
      ) : null}
      {canUpdate ? (
        <button
          type="button"
          onClick={() => onEdit(student)}
          data-testid={`admin-student-edit-${idSuffix}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-cream)]"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>{copy.editBtn}</span>
        </button>
      ) : null}
      {canToggle ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => onToggleStatus(student)}
          data-testid={`admin-student-toggle-${idSuffix}`}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold disabled:opacity-50 ${
            active
              ? "border-red-200 text-red-700 hover:bg-red-50"
              : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
          }`}
        >
          {active ? (
            <Ban className="h-3.5 w-3.5" />
          ) : (
            <Check className="h-3.5 w-3.5" />
          )}
          <span>{active ? copy.disableBtn : copy.enableBtn}</span>
        </button>
      ) : null}
    </div>
  );
}

export function StudentsTable({
  copy,
  students,
  canGet,
  canUpdate,
  canDisable,
  canEnable,
  busyId,
  onView,
  onEdit,
  onToggleStatus,
}: {
  copy: AdminStudentsCopy;
  students: AdminStudent[];
  canGet: boolean;
  canUpdate: boolean;
  canDisable: boolean;
  canEnable: boolean;
  busyId: string | null;
  onView: (student: AdminStudent) => void;
  onEdit: (student: AdminStudent) => void;
  onToggleStatus: (student: AdminStudent) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)]">
      <div className="divide-y divide-[var(--sn-border)] md:hidden">
        {students.map((student) => (
          <div
            key={student.id}
            data-testid={`admin-student-row-mobile-${student.id}`}
            className="space-y-3 p-4"
          >
            <div className="flex items-start gap-3">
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
                  {formatGrade("en", student.grade)} ·{" "}
                  {formatMedium("en", student.medium)} ·{" "}
                  {student.linkedParentsCount} parents
                </p>
              </div>
              <StatusBadge copy={copy} active={student.status === "active"} />
            </div>
            <StudentRowActions
              copy={copy}
              student={student}
              idSuffix={`mobile-${student.id}`}
              canGet={canGet}
              canUpdate={canUpdate}
              canDisable={canDisable}
              canEnable={canEnable}
              busy={busyId === student.id}
              onView={onView}
              onEdit={onEdit}
              onToggleStatus={onToggleStatus}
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
              <th className="px-4 py-3 text-center">{copy.colParents}</th>
              <th className="px-4 py-3">{copy.colJoined}</th>
              <th className="px-4 py-3">{copy.colStatus}</th>
              <th className="px-4 py-3 text-right">
                <span className="sr-only">{copy.colStudent}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--sn-border)]">
            {students.map((student) => (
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
                    {formatGrade("en", student.grade)}
                  </span>
                  <span className="block text-xs">
                    {formatMedium("en", student.medium)}
                  </span>
                </td>
                <td className="px-4 py-3 text-center font-bold text-[var(--sn-text-secondary)]">
                  {student.linkedParentsCount}
                </td>
                <td className="px-4 py-3 text-xs text-[var(--sn-text-muted)]">
                  {formatDate(student.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge
                    copy={copy}
                    active={student.status === "active"}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <StudentRowActions
                    copy={copy}
                    student={student}
                    idSuffix={student.id}
                    canGet={canGet}
                    canUpdate={canUpdate}
                    canDisable={canDisable}
                    canEnable={canEnable}
                    busy={busyId === student.id}
                    onView={onView}
                    onEdit={onEdit}
                    onToggleStatus={onToggleStatus}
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
