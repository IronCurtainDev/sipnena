import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import {
  DEFAULT_ACTIVE_GUARDIAN_ID,
  getGuardianById,
} from "@/data/parent-guardian-links";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { usePrototypeState } from "@/lib/prototype-state";
import { getParentChildStats, resolveGuardianChildren } from "./child-stats";
import { ParentChildCard } from "./child-card";
import { PARENT_COPY } from "./strings";

export function ParentFamilyOverviewScreen() {
  const [lang, setLang] = useSipNenaLanguage();
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const copy = PARENT_COPY[lang];
  const guardianId = state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID;
  const guardian = getGuardianById(state.parentGuardians, guardianId);
  const children = resolveGuardianChildren(
    store,
    state.parentGuardianLinks,
    guardianId,
  );

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.pageTitle}
      roleOverride="parent"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--sn-text-main)]">
            {copy.guardianGreeting}
            {guardian ? ` · ${guardian.shortName}` : ""}
          </h2>
          <p className="mt-1 text-base text-[var(--sn-text-secondary)]">
            {copy.guardianSub}
          </p>
        </div>
        <Link
          to="/parent/link-request"
          className="inline-flex h-12 items-center justify-center rounded-2xl bg-[var(--sn-primary)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--sn-primary-hover)]"
        >
          <Plus className="mr-2 h-4 w-4" aria-hidden />
          {copy.linkChildBtn}
        </Link>
      </div>

      {children.length === 0 ? (
        <section className="rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center shadow-xs">
          <h3 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.emptyTitle}
          </h3>
          <p className="mt-2 text-base text-[var(--sn-text-secondary)]">
            {copy.emptySub}
          </p>
          <p className="mt-4 text-sm text-[var(--sn-text-muted)]">
            {copy.linkChildHint}
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {children.map(({ child, relationship }) => (
            <ParentChildCard
              key={child.id}
              child={child}
              relationship={relationship}
              stats={getParentChildStats(store, child.id)}
              lang={lang}
              copy={copy}
            />
          ))}
        </section>
      )}
    </SipNenaPortalShell>
  );
}
