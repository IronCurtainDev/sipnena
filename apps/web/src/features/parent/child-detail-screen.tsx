import { Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, BarChart3 } from "lucide-react";
import { useEffect } from "react";
import { useCoursesStore } from "@/data/courses";
import {
  DEFAULT_ACTIVE_GUARDIAN_ID,
  getLinkForGuardianChild,
} from "@/data/parent-guardian-links";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import { usePrototypeState } from "@/lib/prototype-state";
import { useOptionalRouteParam } from "@/lib/route-params";
import { getParentChildStats } from "./child-stats";
import { ParentChildDeadlinesPanel } from "./child-deadlines-panel";
import {
  ParentChildQuizPanel,
  ParentChildStatRow,
  ParentChildTimetablePanel,
} from "./child-detail-panels";
import { ParentCoGuardiansPanel } from "./co-guardians-panel";
import { ParentUnlinkedChildNotice } from "./issues-panels";
import { PARENT_COPY } from "./strings";

export function ParentChildDetailScreen() {
  const studentId = useOptionalRouteParam("studentId");
  const navigate = useNavigate();
  const { state, update } = usePrototypeState();
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const copy = PARENT_COPY;
  const guardianId = state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID;
  const link = studentId
    ? getLinkForGuardianChild(state.parentGuardianLinks, guardianId, studentId)
    : undefined;
  const student = store.students.find((s) => s.id === studentId);

  useEffect(() => {
    if (!student || !link) return;
    update((prev) =>
      prev.activeChildId === student.id
        ? prev
        : { ...prev, activeChildId: student.id },
    );
  }, [student, link, update]);

  if (!student || !link) {
    return (
      <SipNenaPortalShell title={copy.pageTitle} roleOverride="parent">
        <ParentUnlinkedChildNotice />
      </SipNenaPortalShell>
    );
  }

  const stats = getParentChildStats(store, student.id);
  const submissions = store.submissions.filter(
    (s) => s.studentId === student.id,
  );

  const openProgress = () => {
    void navigate({
      to: "/parent/child/$studentId/progress",
      params: { studentId: student.id },
    });
  };

  return (
    <SipNenaPortalShell
      title={student.name}
      roleOverride="parent"
      toastMessage={toast}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/parent"
          aria-label={copy.backToChildren}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-main)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </Link>
        <p className="text-sm font-bold text-[var(--sn-text-secondary)]">
          {copy.backToChildren}
        </p>
      </div>

      <section className="flex flex-col gap-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--sn-primary)] text-lg font-bold text-white">
              {student.avatarInitials}
            </div>
            <div>
              <div className="mb-1 flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
                  {student.name}
                </h2>
                <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
                  {copy.relationship[link.relationship]}
                </span>
              </div>
              <p className="text-sm font-medium text-[var(--sn-text-secondary)]">
                {formatGrade("en", student.grade)}
                {student.grade >= 10 ? copy.olBadge : ""}
                {" · "}
                {formatMedium("en", student.medium)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/parent/child/$studentId/progress"
              params={{ studentId: student.id }}
              data-testid="parent-child-progress-link"
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)]"
            >
              <BarChart3 className="h-4 w-4" aria-hidden />
              <span>Full progress</span>
            </Link>
            <Link
              to="/parent/child/$studentId/issues"
              params={{ studentId: student.id }}
              data-testid="parent-child-issues-link"
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-rose-900 hover:bg-rose-100"
            >
              <AlertTriangle className="h-4 w-4" aria-hidden />
              <span>
                Issues &amp; alerts
                {stats.overdueCount > 0 ? ` (${stats.overdueCount})` : ""}
              </span>
            </Link>
          </div>
        </div>
        <ParentCoGuardiansPanel
          studentId={student.id}
          studentName={student.name}
          guardianId={guardianId}
          guardians={state.parentGuardians}
          links={state.parentGuardianLinks}
          copy={copy}
          embedded
          onReportSubmitted={() =>
            showToast("Report sent to school admin for review.")
          }
        />
      </section>

      <ParentChildStatRow stats={stats} copy={copy} />

      <ParentChildDeadlinesPanel
        store={store}
        studentId={student.id}
        courseProgress={stats.courseProgress}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <ParentChildQuizPanel
          store={store}
          studentId={student.id}
          submissions={submissions}
          copy={copy}
          onViewProgress={openProgress}
        />
        <ParentChildTimetablePanel copy={copy} />
      </div>
    </SipNenaPortalShell>
  );
}
