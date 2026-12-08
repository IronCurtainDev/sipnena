import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import {
  ROLE_ENTRY_ROUTE,
  ROLE_LABELS,
} from "@/features/portal-shell/nav-config";
import { ROLE_VISUAL_CONFIG } from "@/features/portal-shell/role-themes";
import { loadCourseStoreState } from "@/data/courses";
import {
  applySingleTeacher,
  resolveTeacherActivation,
} from "@/features/portal-shell/activate-teacher-role";
import { updatePrototypeState, type DemoRole } from "@/lib/prototype-state";
import type { LandingStrings } from "./strings.types";

const DEMO_ROLES: DemoRole[] = ["student", "parent", "teacher", "admin"];

interface LandingNavBarProps {
  onStartFree: () => void;
  onLogin: () => void;
  onScrollToSection: (sectionId: string) => void;
  onExploreCourses?: () => void;
  t: LandingStrings;
}

export function LandingNavBar({
  onStartFree,
  onLogin,
  onScrollToSection,
  t,
}: LandingNavBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onScrollToSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--nl-border)] bg-[var(--nl-cream)]/95 backdrop-blur-md">
      <div className="border-b border-[var(--nl-border)]/70 bg-[var(--nl-surface-muted)] px-4 py-1.5 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[var(--nl-text-secondary)]">
            Separate Portals:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {DEMO_ROLES.map((role) => (
              <Link
                key={role}
                to={ROLE_ENTRY_ROUTE[role]}
                onClick={() => {
                  updatePrototypeState((prev) => ({ ...prev, role }));
                  if (role !== "teacher") return;
                  const preferred = loadCourseStoreState().activeTeacherId;
                  const result = resolveTeacherActivation(preferred);
                  if (result.kind === "single") {
                    applySingleTeacher(result.teacher);
                  } else if (result.kind === "many" && result.preferredId) {
                    applySingleTeacher(
                      result.teachers.find((t) => t.id === result.preferredId)!,
                    );
                  }
                }}
                data-testid={`landing-portal-${role}`}
                className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold transition ${ROLE_VISUAL_CONFIG[role].badgePillCls} hover:opacity-90`}
              >
                {ROLE_LABELS[role]}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="text-left focus:outline-none"
        >
          <span className="text-lg font-black tracking-tight text-[var(--nl-text-main)] sm:text-xl">
            {t.brandName}
          </span>
        </button>

        <nav
          aria-label="Main menu"
          className="hidden items-center gap-8 text-sm font-medium text-[var(--nl-text-secondary)] lg:flex"
        >
          <button
            type="button"
            onClick={() => handleNavClick("grades")}
            className="hover:text-[var(--nl-primary)]"
          >
            {t.navGrades}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("subjects")}
            className="hover:text-[var(--nl-primary)]"
          >
            {t.navSubjects}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("parents")}
            className="hover:text-[var(--nl-primary)]"
          >
            {t.navParents}
          </button>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onLogin}
            className="hidden text-sm font-bold text-[var(--nl-text-main)] hover:text-[var(--nl-primary)] lg:block"
          >
            {t.navLogin}
          </button>

          <button
            type="button"
            onClick={onStartFree}
            className="rounded-full bg-[var(--nl-primary)] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--nl-primary-hover)]"
          >
            {t.startFreeBtn}
          </button>

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--nl-border)] bg-white text-[var(--nl-text-main)] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <nav
          aria-label="Mobile menu"
          className="border-t border-[var(--nl-border)] bg-[var(--nl-cream)] px-4 py-4 lg:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-3">
            <button
              type="button"
              onClick={() => handleNavClick("grades")}
              className="text-left text-sm font-semibold text-[var(--nl-text-secondary)]"
            >
              {t.navGrades}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick("subjects")}
              className="text-left text-sm font-semibold text-[var(--nl-text-secondary)]"
            >
              {t.navSubjects}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick("parents")}
              className="text-left text-sm font-semibold text-[var(--nl-text-secondary)]"
            >
              {t.navParents}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onLogin();
              }}
              className="text-left text-sm font-semibold text-[var(--nl-text-secondary)]"
            >
              {t.navLogin}
            </button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
