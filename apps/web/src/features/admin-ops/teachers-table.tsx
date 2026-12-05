import type { AdminTeacher } from "@repo/contracts";
import { Link } from "@tanstack/react-router";
import { Ban, Check, Pencil, Phone } from "lucide-react";
import { TeacherAvatarBadge } from "@/components/ui/teacher-avatar-badge";
import { formatDate } from "@/lib/format";
import type { AdminTeachersCopy } from "./teachers-strings";

function SubjectChips({ subjects }: { subjects: string[] }) {
  if (subjects.length === 0) {
    return <span className="text-sm text-[var(--sn-text-muted)]">—</span>;
  }
  const visible = subjects.slice(0, 2);
  return (
    <div className="flex flex-wrap gap-1">
      {visible.map((subject) => (
        <span
          key={subject}
          className="rounded-full bg-[var(--sn-cream)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-text-secondary)]"
        >
          {subject}
        </span>
      ))}
      {subjects.length > visible.length ? (
        <span
          title={subjects.slice(visible.length).join(", ")}
          className="rounded-full bg-[var(--sn-olive)] px-2 py-0.5 text-xs font-bold text-[var(--sn-text-secondary)]"
        >
          +{subjects.length - visible.length}
        </span>
      ) : null}
    </div>
  );
}

function StatusBadge({
  copy,
  active,
}: {
  copy: AdminTeachersCopy;
  active: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
        active
          ? "bg-emerald-100 text-emerald-900"
          : "bg-[var(--sn-olive)] text-[var(--sn-text-secondary)]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-600" : "bg-slate-500"
        }`}
      />
      {active ? copy.statusActive : copy.statusDisabled}
    </span>
  );
}

function TeacherActions({
  copy,
  teacher,
  canUpdate,
  canDisable,
  canEnable,
  busy,
  onToggleStatus,
}: {
  copy: AdminTeachersCopy;
  teacher: AdminTeacher;
  canUpdate: boolean;
  canDisable: boolean;
  canEnable: boolean;
  busy: boolean;
  onToggleStatus: (teacher: AdminTeacher) => void;
}) {
  const active = teacher.status === "active";
  const canToggle = active ? canDisable : canEnable;
  if (!canUpdate && !canToggle) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {canUpdate ? (
        <Link
          to="/admin/teachers/$teacherId/edit"
          params={{ teacherId: teacher.id }}
          data-testid={`admin-edit-teacher-${teacher.id}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-cream)]"
        >
          <Pencil className="h-3.5 w-3.5" />
          {copy.editBtn}
        </Link>
      ) : null}
      {canToggle ? (
        <button
          type="button"
          disabled={busy}
          data-testid={`admin-toggle-teacher-${teacher.id}`}
          onClick={() => onToggleStatus(teacher)}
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
          {active ? copy.disableBtn : copy.enableBtn}
        </button>
      ) : null}
    </div>
  );
}

export function TeachersTable({
  copy,
  teachers,
  canUpdate,
  canDisable,
  canEnable,
  busyId,
  onToggleStatus,
}: {
  copy: AdminTeachersCopy;
  teachers: AdminTeacher[];
  canUpdate: boolean;
  canDisable: boolean;
  canEnable: boolean;
  busyId: string | null;
  onToggleStatus: (teacher: AdminTeacher) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)]">
      <div className="divide-y divide-[var(--sn-border)] md:hidden">
        {teachers.map((teacher) => (
          <div
            key={teacher.id}
            data-testid={`admin-teacher-row-mobile-${teacher.id}`}
            className="space-y-3 p-4"
          >
            <div className="flex items-start gap-3">
              <TeacherAvatarBadge
                name={teacher.name}
                avatarInitials={teacher.avatarInitials}
                avatarUrl={teacher.avatarUrl ?? undefined}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-[var(--sn-text-main)]">
                  {teacher.name}
                </p>
                <p className="truncate text-xs text-[var(--sn-text-muted)]">
                  {teacher.email}
                </p>
                {teacher.phone ? (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--sn-text-muted)]">
                    <Phone className="h-3 w-3" />
                    {teacher.phone}
                  </p>
                ) : null}
              </div>
              <StatusBadge copy={copy} active={teacher.status === "active"} />
            </div>
            <SubjectChips subjects={teacher.subjects} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--sn-text-muted)]">
                {copy.colJoined}: {formatDate(teacher.createdAt)}
              </span>
              <TeacherActions
                copy={copy}
                teacher={teacher}
                canUpdate={canUpdate}
                canDisable={canDisable}
                canEnable={canEnable}
                busy={busyId === teacher.id}
                onToggleStatus={onToggleStatus}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-[var(--sn-border)] bg-[var(--sn-cream)]/60 text-xs font-bold uppercase tracking-wide text-[var(--sn-text-muted)]">
            <tr>
              <th className="px-4 py-3">{copy.colName}</th>
              <th className="px-4 py-3">{copy.colSubjects}</th>
              <th className="px-4 py-3">{copy.colStatus}</th>
              <th className="px-4 py-3">{copy.colJoined}</th>
              <th className="px-4 py-3 text-right">
                <span className="sr-only">{copy.colActions}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--sn-border)]">
            {teachers.map((teacher) => (
              <tr
                key={teacher.id}
                data-testid={`admin-teacher-row-${teacher.id}`}
                className="align-top transition hover:bg-[var(--sn-cream)]/50"
              >
                <td className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <TeacherAvatarBadge
                      name={teacher.name}
                      avatarInitials={teacher.avatarInitials}
                      avatarUrl={teacher.avatarUrl ?? undefined}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[var(--sn-text-main)]">
                        {teacher.name}
                      </p>
                      <p className="truncate text-xs text-[var(--sn-text-muted)]">
                        {teacher.email}
                      </p>
                      {teacher.phone ? (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--sn-text-muted)]">
                          <Phone className="h-3 w-3" />
                          {teacher.phone}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <SubjectChips subjects={teacher.subjects} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge
                    copy={copy}
                    active={teacher.status === "active"}
                  />
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--sn-text-muted)]">
                  {formatDate(teacher.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <TeacherActions
                      copy={copy}
                      teacher={teacher}
                      canUpdate={canUpdate}
                      canDisable={canDisable}
                      canEnable={canEnable}
                      busy={busyId === teacher.id}
                      onToggleStatus={onToggleStatus}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
