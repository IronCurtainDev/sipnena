import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { setActiveStudentId, useCoursesStore } from "@/data/courses";
import {
  DEFAULT_ACTIVE_GUARDIAN_ID,
  getLinkForGuardianChild,
} from "@/data/parent-guardian-links";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import { usePrototypeState } from "@/lib/prototype-state";
import { getParentChildStats } from "./child-stats";
import {
  ParentChildQuizPanel,
  ParentChildStatRow,
  ParentChildTimetablePanel,
} from "./child-detail-panels";
import { ParentCoGuardiansPanel } from "./co-guardians-panel";
import { PARENT_COPY } from "./strings";

export function ParentChildDetailScreen() {
  const { studentId } = useParams({ strict: false });
  const navigate = useNavigate();
  const [lang, setLang] = useSipNenaLanguage();
  const { state, update } = usePrototypeState();
  const { store } = useCoursesStore();
  const copy = PARENT_COPY[lang];
  const guardianId = state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID;
  const link = studentId
    ? getLinkForGuardianChild(
        state.parentGuardianLinks,
        guardianId,
        studentId,
      )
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
      <SipNenaPortalShell
        lang={lang}
        onLanguageChange={setLang}
        title={copy.pageTitle}
        roleOverride="parent"
      >
        <Link
          to="/parent"
          className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-text-main)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {copy.backToChildren}
        </Link>
        <p className="text-base text-[var(--sn-text-secondary)]">
          {copy.emptySub}
        </p>
      </SipNenaPortalShell>
    );
  }

  const stats = getParentChildStats(store, student.id);
  const submissions = store.submissions.filter(
    (s) => s.studentId === student.id,
  );

  const openProgress = () => {
    update((prev) => ({ ...prev, activeChildId: student.id }));
    setActiveStudentId(student.id);
    void navigate({ to: "/progress" });
  };

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={student.name}
      roleOverride="parent"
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
              {formatGrade(lang, student.grade)}
              {student.grade >= 10 ? copy.olBadge : ""}
              {" · "}
              {formatMedium(lang, student.medium)}
            </p>
          </div>
        </div>
        <ParentCoGuardiansPanel
          studentId={student.id}
          guardianId={guardianId}
          guardians={state.parentGuardians}
          links={state.parentGuardianLinks}
          copy={copy}
          embedded
        />
      </section>

      <ParentChildStatRow stats={stats} copy={copy} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <ParentChildQuizPanel
          store={store}
          submissions={submissions}
          lang={lang}
          copy={copy}
          onViewProgress={openProgress}
        />
        <ParentChildTimetablePanel lang={lang} copy={copy} />
      </div>
    </SipNenaPortalShell>
  );
}
