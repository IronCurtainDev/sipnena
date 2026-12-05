import { useState } from "react";
import { Link2 } from "lucide-react";
import type { StudentAccount } from "@/data/courses";
import { adminLinkParentToChild } from "@/data/parent-guardian-mutations";
import type {
  GuardianRelationship,
  ParentGuardianAccount,
} from "@/data/parent-guardian-links";
import { formatMedium } from "@/lib/i18n-common";
import type { AdminParentLinksCopy } from "./parent-links-strings";

interface Props {
  guardians: ParentGuardianAccount[];
  students: StudentAccount[];
  copy: AdminParentLinksCopy;
  onLinked: () => void;
  onMissing: () => void;
}

export function AdminParentLinksManualForm({
  guardians,
  students,
  copy,
  onLinked,
  onMissing,
}: Props) {
  const [guardianId, setGuardianId] = useState(guardians[0]?.id ?? "");
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [relationship, setRelationship] =
    useState<GuardianRelationship>("mother");

  return (
    <section className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6">
      <div>
        <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
          {copy.manualHeading}
        </h2>
        <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
          {copy.manualSub}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.parentLabel}
          </span>
          <select
            value={guardianId}
            onChange={(e) => setGuardianId(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm"
            data-testid="admin-link-guardian"
          >
            {guardians.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.email})
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.studentLabel}
          </span>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm"
            data-testid="admin-link-student"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · G{s.grade} · {formatMedium("en", s.medium)} (
                {s.email})
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.relationshipLabel}
          </span>
          <select
            value={relationship}
            onChange={(e) =>
              setRelationship(e.target.value as GuardianRelationship)
            }
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm"
          >
            <option value="mother">Mother</option>
            <option value="father">Father</option>
            <option value="guardian">Guardian</option>
          </select>
        </label>

        <div className="flex items-end">
          <button
            type="button"
            data-testid="admin-link-submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)]"
            onClick={() => {
              if (!guardianId || !studentId) {
                onMissing();
                return;
              }
              adminLinkParentToChild({ guardianId, studentId, relationship });
              onLinked();
            }}
          >
            <Link2 className="h-4 w-4" aria-hidden />
            <span>{copy.linkBtn}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
