import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, Menu, MessageCircleQuestion, Search, User } from "lucide-react";
import {
  getParentDeadlineNotifications,
  useCoursesStore,
} from "@/data/courses";
import { useStudentAnnouncements } from "@/features/student/use-student-courses";
import { useStudentMe } from "@/features/student/use-student-me";
import {
  DEFAULT_ACTIVE_GUARDIAN_ID,
  getLinksForGuardian,
} from "@/data/parent-guardian-links";
import { useAccess } from "@/features/access/use-access";
import { usePrototypeState, type DemoRole } from "@/lib/prototype-state";
import { ActiveTeacherChip } from "./active-teacher-chip";
import { AdminHeaderControls } from "./admin-header-controls";
import {
  MOBILE_TABS_BY_ROLE,
  PORTAL_NAV_GROUPS,
  type PortalNavLink,
} from "./nav-config";
import { PortalMobileBottomBar } from "./portal-bottom-nav";
import { PortalDesktopNav, PortalMobileDrawer } from "./portal-nav";
import { ROLE_VISUAL_CONFIG } from "./role-themes";

interface PortalShellProps {
  title: string;
  roleOverride: DemoRole;
  toastMessage?: string | null;
  children: ReactNode;
}

export function NenaLokaPortalShell({
  title,
  roleOverride,
  toastMessage,
  children,
}: PortalShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { state, setRole } = usePrototypeState();
  const { store } = useCoursesStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const studentAnnouncements = useStudentAnnouncements();
  const studentMe = useStudentMe({ enabled: roleOverride === "student" });

  const activeRole = roleOverride;
  const theme = ROLE_VISUAL_CONFIG[activeRole];
  const navGrade = studentMe.data?.grade ?? state.grade;
  const navMedium = studentMe.data?.medium ?? state.medium;
  const access = useAccess(activeRole === "admin");
  const canViewAdminNav = (item: PortalNavLink) => {
    if (activeRole !== "admin" || access.pending || access.error) return true;
    if (item.to === "/admin/teachers") return access.can("teacher:list");
    if (item.to === "/admin/students") return access.can("student:list");
    if (item.to === "/admin/links") {
      return access.canAny("parent-link:list", "guardian-report:list");
    }
    if (item.to === "/admin/users") return access.can("user:list");
    if (item.to === "/admin/files") return access.can("file:list-any");
    if (item.to === "/admin/roles") return access.can("role:list");
    if (item.to === "/admin/audit") return access.can("audit:list");
    return true;
  };
  const navGroups = PORTAL_NAV_GROUPS[activeRole]
    .map((group) => ({
      ...group,
      items: group.items.filter(canViewAdminNav),
    }))
    .filter((group) => group.items.length > 0);
  const mobileTabs = MOBILE_TABS_BY_ROLE[activeRole]
    .filter(canViewAdminNav)
    .slice(0, 4);
  const liveNotificationIds =
    activeRole === "student"
      ? (studentAnnouncements.data?.data ?? []).map((a) => a.id)
      : [];
  const readSet = new Set(state.readNotificationIds);
  const unreadCount = liveNotificationIds.filter(
    (id) => !readSet.has(id),
  ).length;
  const pendingDoubtsCount = state.doubts.filter(
    (d) => d.status === "pending",
  ).length;
  const parentAlertCount =
    activeRole === "parent"
      ? getParentDeadlineNotifications(
          store,
          getLinksForGuardian(
            state.parentGuardianLinks,
            state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID,
          ).map((l) => l.studentId),
        ).length
      : 0;

  const lockRole = () => {
    if (state.role !== roleOverride) {
      setRole(roleOverride);
    }
  };

  return (
    <div
      className={`nenaloka-onboarding flex min-h-svh flex-col text-[var(--nl-text-main)] antialiased sm:flex-row ${theme.pageBgCls}`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[var(--nl-primary)] focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to content
      </a>
      <PortalDesktopNav
        activeRole={activeRole}
        grade={navGrade}
        medium={navMedium}
        pathname={pathname}
        navGroups={navGroups}
        onNavClick={lockRole}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-28 sm:pb-6">
        <header className="sticky top-0 z-30 border-b border-[var(--nl-border)] bg-[var(--nl-surface)]/95 backdrop-blur-md">
          <div className="flex h-14 items-center justify-between gap-2 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] text-[var(--nl-text-main)] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <span
                className={`hidden shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide sm:inline-flex ${theme.badgePillCls}`}
              >
                {theme.portalBadge}
              </span>
              <h1 className="truncate text-base font-extrabold text-[var(--nl-text-main)] sm:text-lg">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              {activeRole === "student" && (
                <>
                  <Link
                    to="/student/search"
                    onClick={lockRole}
                    aria-label="Search lessons and past papers"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] text-[var(--nl-text-main)] hover:bg-[var(--nl-sage)]"
                  >
                    <Search className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/student/notifications"
                    onClick={lockRole}
                    aria-label="Notifications"
                    className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] text-[var(--nl-text-main)] hover:bg-[var(--nl-sage)]"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-xs font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                </>
              )}

              {activeRole === "parent" && (
                <Link
                  to="/parent/issues"
                  onClick={lockRole}
                  aria-label="Student issues and alerts"
                  data-testid="parent-header-alerts"
                  className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] text-[var(--nl-text-main)] hover:bg-[var(--nl-sage)]"
                >
                  <Bell className="h-4 w-4" />
                  {parentAlertCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-xs font-bold text-white">
                      {parentAlertCount}
                    </span>
                  )}
                </Link>
              )}

              {activeRole === "teacher" && (
                <>
                  <ActiveTeacherChip />
                  <Link
                    to="/teacher/doubts"
                    onClick={lockRole}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 text-xs font-bold text-[#0B3B3C]"
                  >
                    <MessageCircleQuestion className="h-3.5 w-3.5" />
                    <span>{pendingDoubtsCount}</span>
                  </Link>
                </>
              )}

              {activeRole === "student" ? (
                <Link
                  to="/student/me"
                  onClick={lockRole}
                  aria-label={theme.personaName}
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-xs font-bold ${theme.avatarBtnCls}`}
                >
                  <User className="h-4 w-4" />
                </Link>
              ) : activeRole === "admin" ? (
                <AdminHeaderControls />
              ) : (
                <span
                  className={`hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold sm:inline-flex ${theme.avatarBtnCls}`}
                >
                  {theme.personaShort}
                </span>
              )}
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="w-full flex-1 space-y-5 px-4 py-4 sm:px-6 sm:py-6 xl:px-8"
        >
          {children}
        </main>
      </div>

      <PortalMobileBottomBar
        pathname={pathname}
        mobileTabs={mobileTabs}
        theme={theme}
        onTabClick={lockRole}
        onOpenMenu={() => setMobileMenuOpen(true)}
      />

      <PortalMobileDrawer
        activeRole={activeRole}
        isOpen={mobileMenuOpen}
        grade={navGrade}
        medium={navMedium}
        pathname={pathname}
        navGroups={navGroups}
        onNavClick={lockRole}
        onClose={() => setMobileMenuOpen(false)}
      />

      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 flex max-w-sm items-center gap-2 rounded-xl bg-[var(--nl-text-main)] px-4 py-3 text-xs font-semibold text-white shadow-xl sm:bottom-6 sm:right-6"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          <span>{toastMessage}</span>
        </aside>
      )}
    </div>
  );
}
