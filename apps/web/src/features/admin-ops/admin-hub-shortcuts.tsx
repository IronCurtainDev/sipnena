import type { AdminOverview } from "@repo/contracts";
import { Link } from "@tanstack/react-router";
import { GraduationCap, Link2, Users, type LucideIcon } from "lucide-react";
import type { Access } from "@/features/access/use-access";
import { ADMIN_HUB_COPY } from "./admin-hub-strings";
import { ADMIN_STUDENTS_COPY } from "./students-strings";

interface Shortcut {
  to: "/admin/teachers" | "/admin/students" | "/admin/links";
  testId: string;
  title: string;
  description: string;
  cta: string;
  badge: string;
  icon: LucideIcon;
  iconCls: string;
  hoverCls: string;
  ctaCls: string;
  visible: boolean;
}

export function AdminHubShortcuts({
  access,
  data,
}: {
  access: Access;
  data: AdminOverview | undefined;
}) {
  const copy = ADMIN_HUB_COPY;
  const studentCopy = ADMIN_STUDENTS_COPY;
  const pendingCount = data?.parentLinks?.pendingRequests ?? 0;
  const openReportsCount = data?.guardianReports?.openReports ?? 0;
  const activeLinksCount = data?.parentLinks?.activeLinks ?? 0;

  const shortcuts = (
    [
      {
        to: "/admin/teachers",
        testId: "admin-hub-teachers",
        title: copy.teachersTitle,
        description: copy.teachersDesc,
        cta: copy.teachersCta,
        badge: `${data?.teachers?.total ?? 0} ${copy.teacherCountLabel}`,
        icon: GraduationCap,
        iconCls: "bg-[var(--nl-olive)] text-[var(--nl-primary)]",
        hoverCls: "hover:border-[var(--nl-primary)]",
        ctaCls: "text-[var(--nl-primary)]",
        visible: access.can("teacher:list"),
      },
      {
        to: "/admin/students",
        testId: "admin-hub-students",
        title: studentCopy.hubTitle,
        description: studentCopy.hubDesc,
        cta: studentCopy.hubCta,
        badge: `${data?.students?.total ?? 0} ${studentCopy.studentCountLabel}`,
        icon: Users,
        iconCls: "bg-sky-100 text-sky-900",
        hoverCls: "hover:border-sky-400",
        ctaCls: "text-sky-900",
        visible: access.can("student:list"),
      },
      {
        to: "/admin/links",
        testId: "admin-hub-links",
        title: copy.linksTitle,
        description: copy.linksDesc,
        cta: copy.linksCta,
        badge:
          openReportsCount > 0
            ? `${openReportsCount} ${openReportsCount === 1 ? "report" : "reports"}`
            : pendingCount > 0
              ? `${pendingCount} pending`
              : `${activeLinksCount} linked`,
        icon: Link2,
        iconCls: "bg-amber-100 text-amber-900",
        hoverCls: "hover:border-amber-400",
        ctaCls: "text-amber-900",
        visible: access.canAny("parent-link:list", "guardian-report:list"),
      },
    ] satisfies Shortcut[]
  ).filter((item) => item.visible);

  if (shortcuts.length === 0) return null;

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {shortcuts.map(
        ({
          to,
          testId,
          title,
          description,
          cta,
          badge,
          icon: Icon,
          iconCls,
          hoverCls,
          ctaCls,
        }) => (
          <Link
            key={to}
            to={to}
            className={`group flex flex-col justify-between rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xs transition ${hoverCls}`}
            data-testid={testId}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${iconCls}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-[var(--nl-surface-muted)] px-3 py-1 text-xs font-extrabold text-[var(--nl-text-main)]">
                  {badge}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[var(--nl-text-main)]">
                {title}
              </h3>
              <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
                {description}
              </p>
            </div>
            <span
              className={`mt-5 inline-flex min-h-[44px] items-center text-sm font-bold group-hover:underline ${ctaCls}`}
            >
              {cta} →
            </span>
          </Link>
        ),
      )}
    </section>
  );
}
