import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useCoursesStore } from "@/data/courses";
import { adminLinkParentToChild } from "@/data/parent-guardian-mutations";
import type { GuardianRelationship } from "@/data/parent-guardian-links";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { usePrototypeState } from "@/lib/prototype-state";
import { AdminParentLinksPending } from "./parent-links-pending";
import { ADMIN_PARENT_LINKS_COPY } from "./parent-links-strings";

export function AdminParentLinksScreen() {
  const lang = "en" as const;
  const copy = ADMIN_PARENT_LINKS_COPY[lang];
  const { store } = useCoursesStore();
  const { state } = usePrototypeState();

  const [guardianId, setGuardianId] = useState(
    state.parentGuardians[0]?.id ?? "",
  );
  const [studentId, setStudentId] = useState(store.students[0]?.id ?? "");
  const [relationship, setRelationship] =
    useState<GuardianRelationship>("mother");
  const [message, setMessage] = useState<string | null>(null);

  const pending = useMemo(
    () => state.parentLinkRequests.filter((r) => r.status === "pending"),
    [state.parentLinkRequests],
  );

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={() => {}}
      title={copy.pageTitle}
      roleOverride="admin"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base text-[var(--sn-text-secondary)]">{copy.pageSub}</p>
        <Link
          to="/admin/students"
          className="text-sm font-bold text-[var(--sn-primary)] hover:underline"
        >
          {copy.backStudents}
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs lg:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold">{copy.parentLabel}</span>
          <select
            value={guardianId}
            onChange={(e) => setGuardianId(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] px-3"
            data-testid="admin-link-guardian"
          >
            {state.parentGuardians.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.email})
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold">{copy.studentLabel}</span>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] px-3"
            data-testid="admin-link-student"
          >
            {store.students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · G{s.grade}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold">{copy.relationshipLabel}</span>
          <select
            value={relationship}
            onChange={(e) =>
              setRelationship(e.target.value as GuardianRelationship)
            }
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] px-3"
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
            className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-[var(--sn-primary)] text-sm font-bold text-white"
            onClick={() => {
              if (!guardianId || !studentId) {
                setMessage(copy.missingSelection);
                return;
              }
              adminLinkParentToChild({ guardianId, studentId, relationship });
              setMessage(copy.linkedMsg);
            }}
          >
            {copy.linkBtn}
          </button>
        </div>
        {message ? (
          <p className="text-sm font-bold text-[var(--sn-primary)] lg:col-span-2">
            {message}
          </p>
        ) : null}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
          {copy.pendingHeading}
        </h2>
        <AdminParentLinksPending
          pending={pending}
          guardians={state.parentGuardians}
          students={store.students}
          fallbackStudentId={studentId}
          copy={copy}
          onLinked={() => setMessage(copy.linkedMsg)}
          onRejected={() => setMessage(copy.rejectedMsg)}
          onNeedStudent={() => setMessage(copy.missingSelection)}
          onPrefill={(input) => {
            setGuardianId(input.guardianId);
            setStudentId(input.studentId);
            setRelationship(input.relationship);
          }}
        />
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold">{copy.existingHeading}</h2>
        <ul className="space-y-1 text-sm">
          {state.parentGuardianLinks.map((l) => {
            const g = state.parentGuardians.find((x) => x.id === l.guardianId);
            const s = store.students.find((x) => x.id === l.studentId);
            return (
              <li
                key={`${l.guardianId}-${l.studentId}`}
                className="rounded-xl bg-[var(--sn-surface-muted)] px-3 py-2"
              >
                {g?.name ?? l.guardianId} · {s?.name ?? l.studentId} ·{" "}
                {l.relationship}
              </li>
            );
          })}
        </ul>
      </section>
    </SipNenaPortalShell>
  );
}
