import type { StudentAccount } from "@/data/courses";
import {
  adminLinkParentToChild,
  adminRejectLinkRequest,
} from "@/data/parent-guardian-mutations";
import type {
  GuardianRelationship,
  ParentGuardianAccount,
  ParentLinkRequest,
} from "@/data/parent-guardian-links";
import type { AdminParentLinksCopy } from "./parent-links-strings";

interface Props {
  pending: ParentLinkRequest[];
  guardians: ParentGuardianAccount[];
  students: StudentAccount[];
  fallbackStudentId: string;
  copy: AdminParentLinksCopy;
  onLinked: () => void;
  onRejected: () => void;
  onNeedStudent: () => void;
  onPrefill: (input: {
    guardianId: string;
    studentId: string;
    relationship: GuardianRelationship;
  }) => void;
}

export function AdminParentLinksPending({
  pending,
  guardians,
  students,
  fallbackStudentId,
  copy,
  onLinked,
  onRejected,
  onNeedStudent,
  onPrefill,
}: Props) {
  if (pending.length === 0) {
    return (
      <p className="text-sm text-[var(--sn-text-secondary)]">{copy.noPending}</p>
    );
  }

  return (
    <ul className="space-y-2">
      {pending.map((r) => {
        const guardian = guardians.find((g) => g.id === r.guardianId);
        return (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 py-3"
            data-testid={`admin-pending-link-${r.id}`}
          >
            <div>
              <p className="font-bold text-[var(--sn-text-main)]">
                {guardian?.name ?? r.guardianId} → {r.childName}
              </p>
              <p className="text-xs text-[var(--sn-text-secondary)]">
                {r.relationship}
                {r.note ? ` · ${r.note}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="h-10 rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white"
                onClick={() => {
                  const sid =
                    r.studentId ||
                    students.find(
                      (s) =>
                        s.name.toLowerCase() === r.childName.toLowerCase(),
                    )?.id ||
                    fallbackStudentId;
                  if (!sid) {
                    onNeedStudent();
                    return;
                  }
                  onPrefill({
                    guardianId: r.guardianId,
                    studentId: sid,
                    relationship: r.relationship,
                  });
                  adminLinkParentToChild({
                    guardianId: r.guardianId,
                    studentId: sid,
                    relationship: r.relationship,
                    requestId: r.id,
                  });
                  onLinked();
                }}
              >
                {copy.approveBtn}
              </button>
              <button
                type="button"
                className="h-10 rounded-xl border border-[var(--sn-border)] px-4 text-xs font-bold"
                onClick={() => {
                  adminRejectLinkRequest(r.id);
                  onRejected();
                }}
              >
                {copy.rejectBtn}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
