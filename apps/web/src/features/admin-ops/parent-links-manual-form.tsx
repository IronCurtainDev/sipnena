import type {
  AdminGuardianRelationship,
  AdminParentAccount,
  AdminStudent,
} from "@repo/contracts";
import { useMutation } from "@tanstack/react-query";
import { Link2, UserPlus } from "lucide-react";
import { useState } from "react";
import { Feedback } from "@/components/app/feedback";
import { formatMedium } from "@/lib/i18n-common";
import { createAdminParent, createAdminParentLink } from "./api-links";
import type { AdminParentLinksCopy } from "./parent-links-strings";

interface Props {
  guardians: AdminParentAccount[];
  students: AdminStudent[];
  copy: AdminParentLinksCopy;
  onLinked: () => void;
  onParentCreated: () => void;
  onMissing: () => void;
}

export function AdminParentLinksManualForm({
  guardians,
  students,
  copy,
  onLinked,
  onParentCreated,
  onMissing,
}: Props) {
  const [guardianId, setGuardianId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [relationship, setRelationship] =
    useState<AdminGuardianRelationship>("mother");
  const [addingParent, setAddingParent] = useState(false);
  const [parentName, setParentName] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [error, setError] = useState<unknown>(null);

  const activeGuardianId = guardianId || guardians[0]?.id || "";
  const activeStudentId = studentId || students[0]?.id || "";

  const linkMutation = useMutation({
    mutationFn: createAdminParentLink,
    onSuccess: () => {
      setError(null);
      onLinked();
    },
    onError: (err) => setError(err),
  });

  const parentMutation = useMutation({
    mutationFn: createAdminParent,
    onSuccess: (created) => {
      setError(null);
      setGuardianId(created.id);
      setParentName("");
      setParentEmail("");
      setAddingParent(false);
      onParentCreated();
    },
    onError: (err) => setError(err),
  });

  return (
    <section className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.manualHeading}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
            {copy.manualSub}
          </p>
        </div>
        <button
          type="button"
          data-testid="admin-toggle-add-parent"
          onClick={() => setAddingParent((prev) => !prev)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] px-3.5 text-xs font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-cream)]"
        >
          <UserPlus className="h-4 w-4" aria-hidden />
          <span>{addingParent ? "Close" : "Register parent account"}</span>
        </button>
      </div>

      <Feedback error={error} />

      {addingParent ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            parentMutation.mutate({ name: parentName, email: parentEmail });
          }}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-4 sm:grid-cols-3"
        >
          <input
            required
            placeholder="Parent full name"
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            data-testid="admin-new-parent-name"
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Parent Google email"
            value={parentEmail}
            onChange={(e) => setParentEmail(e.target.value)}
            data-testid="admin-new-parent-email"
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
          />
          <button
            type="submit"
            disabled={parentMutation.isPending}
            data-testid="admin-new-parent-submit"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
          >
            {parentMutation.isPending ? "Adding…" : "Save parent account"}
          </button>
        </form>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.parentLabel}
          </span>
          <select
            value={activeGuardianId}
            onChange={(e) => setGuardianId(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm"
            data-testid="admin-link-guardian"
          >
            {guardians.length === 0 ? (
              <option value="">No parent accounts yet</option>
            ) : (
              guardians.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.email})
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.studentLabel}
          </span>
          <select
            value={activeStudentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm"
            data-testid="admin-link-student"
          >
            {students.length === 0 ? (
              <option value="">No student accounts yet</option>
            ) : (
              students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · G{s.grade} · {formatMedium("en", s.medium)} (
                  {s.email})
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.relationshipLabel}
          </span>
          <select
            value={relationship}
            onChange={(e) =>
              setRelationship(e.target.value as AdminGuardianRelationship)
            }
            data-testid="admin-link-relationship"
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
            disabled={linkMutation.isPending}
            data-testid="admin-link-submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)] disabled:opacity-50"
            onClick={() => {
              if (!activeGuardianId || !activeStudentId) {
                onMissing();
                return;
              }
              linkMutation.mutate({
                guardianUserId: activeGuardianId,
                studentUserId: activeStudentId,
                relationship,
              });
            }}
          >
            <Link2 className="h-4 w-4" aria-hidden />
            <span>{linkMutation.isPending ? "Linking…" : copy.linkBtn}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
