import { Link } from "@tanstack/react-router";
import { Clock, GraduationCap, Link2, Users } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { usePrototypeState } from "@/lib/prototype-state";
import { AdminStatCard } from "./admin-stat-card";
import { AdminParentLinksExisting } from "./parent-links-existing";
import { AdminParentLinksManualForm } from "./parent-links-manual-form";
import { AdminParentLinksPending } from "./parent-links-pending";
import { AdminParentLinkReports } from "./parent-links-reports";
import { ADMIN_PARENT_LINKS_COPY } from "./parent-links-strings";

export function AdminParentLinksScreen() {
  const copy = ADMIN_PARENT_LINKS_COPY;
  const { store } = useCoursesStore();
  const { state } = usePrototypeState();
  const { toast, showToast } = useToastMessage();

  const pendingCount = state.parentLinkRequests.filter(
    (r) => r.status === "pending",
  ).length;
  const linkedParentsCount = new Set(
    state.parentGuardianLinks.map((l) => l.guardianId),
  ).size;
  const linkedStudentsCount = new Set(
    state.parentGuardianLinks.map((l) => l.studentId),
  ).size;

  return (
    <SipNenaPortalShell
      title={copy.pageTitle}
      roleOverride="admin"
      toastMessage={toast}
    >
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
            {copy.heading}
          </h2>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {copy.pageSub}
          </p>
        </div>
        <Link
          to="/admin/students"
          className="inline-flex min-h-11 items-center self-start rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-cream)] sm:self-auto"
        >
          {copy.backStudents}
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard
          icon={Clock}
          label={copy.statPending}
          value={pendingCount}
          tone={
            pendingCount > 0
              ? "bg-amber-100 text-amber-950"
              : "bg-slate-200 text-slate-700"
          }
        />
        <AdminStatCard
          icon={Link2}
          label={copy.statActiveLinks}
          value={state.parentGuardianLinks.length}
          tone="bg-emerald-100 text-emerald-900"
        />
        <AdminStatCard
          icon={Users}
          label={copy.statParents}
          value={linkedParentsCount}
          tone="bg-[#111827] text-amber-300"
        />
        <AdminStatCard
          icon={GraduationCap}
          label={copy.statStudents}
          value={linkedStudentsCount}
          tone="bg-sky-100 text-sky-900"
        />
      </section>

      <AdminParentLinkReports
        reports={state.parentGuardianReports}
        links={state.parentGuardianLinks}
        guardians={state.parentGuardians}
        onResolved={(msg) => showToast(msg)}
      />

      <AdminParentLinksPending
        requests={state.parentLinkRequests}
        links={state.parentGuardianLinks}
        guardians={state.parentGuardians}
        students={store.students}
        copy={copy}
        onLinked={() => showToast(copy.linkedMsg)}
        onRejected={() => showToast(copy.rejectedMsg)}
        onNeedStudent={() => showToast(copy.missingSelection)}
      />

      <AdminParentLinksExisting
        links={state.parentGuardianLinks}
        guardians={state.parentGuardians}
        students={store.students}
        copy={copy}
        onUnlinked={() => showToast(copy.unlinkedToast)}
      />

      <AdminParentLinksManualForm
        guardians={state.parentGuardians}
        students={store.students}
        copy={copy}
        onLinked={() => showToast(copy.linkedMsg)}
        onMissing={() => showToast(copy.missingSelection)}
      />
    </SipNenaPortalShell>
  );
}
