import { Link } from "@tanstack/react-router";
import { Clock, Flag, Link2, UserPlus, type LucideIcon } from "lucide-react";
import { ADMIN_PARENT_LINKS_COPY } from "./parent-links-strings";

interface ChooserCard {
  to:
    | "/admin/links/requests"
    | "/admin/links/active"
    | "/admin/links/new"
    | "/admin/links/reports";
  testId: string;
  title: string;
  description: string;
  cta: string;
  badge: string;
  icon: LucideIcon;
  iconCls: string;
  visible: boolean;
}

export function ParentLinksChooserCards({
  pendingCount,
  activeLinks,
  openReports,
  canLinks,
  canCreate,
  canReports,
}: {
  pendingCount: number;
  activeLinks: number;
  openReports: number;
  canLinks: boolean;
  canCreate: boolean;
  canReports: boolean;
}) {
  const copy = ADMIN_PARENT_LINKS_COPY;
  const cards = (
    [
      {
        to: "/admin/links/requests",
        testId: "admin-links-requests",
        title: copy.requestsTitle,
        description: copy.requestsDesc,
        cta: copy.requestsCta,
        badge: `${pendingCount} pending`,
        icon: Clock,
        iconCls: "bg-amber-100 text-amber-950",
        visible: canLinks,
      },
      {
        to: "/admin/links/active",
        testId: "admin-links-active",
        title: copy.activeTitle,
        description: copy.activeDesc,
        cta: copy.activeCta,
        badge: `${activeLinks} active`,
        icon: Link2,
        iconCls: "bg-emerald-100 text-emerald-900",
        visible: canLinks,
      },
      {
        to: "/admin/links/new",
        testId: "admin-links-new",
        title: copy.newTitle,
        description: copy.newDesc,
        cta: copy.newCta,
        badge: "Manual",
        icon: UserPlus,
        iconCls: "bg-sky-100 text-sky-900",
        visible: canLinks && canCreate,
      },
      {
        to: "/admin/links/reports",
        testId: "admin-links-reports",
        title: copy.reportsTitle,
        description: copy.reportsDesc,
        cta: copy.reportsCta,
        badge: `${openReports} open`,
        icon: Flag,
        iconCls: "bg-rose-100 text-rose-900",
        visible: canReports,
      },
    ] satisfies ChooserCard[]
  ).filter((card) => card.visible);

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-lg font-extrabold text-[var(--nl-text-main)]">
          {copy.chooseHeading}
        </h3>
        <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
          {copy.chooseSub}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {cards.map(
          ({
            to,
            testId,
            title,
            description,
            cta,
            badge,
            icon: Icon,
            iconCls,
          }) => (
            <Link
              key={to}
              to={to}
              data-testid={testId}
              className="group flex flex-col justify-between rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xs transition hover:border-[var(--nl-primary)]"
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
                <h4 className="mt-4 text-lg font-extrabold text-[var(--nl-text-main)]">
                  {title}
                </h4>
                <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
                  {description}
                </p>
              </div>
              <span className="mt-5 inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--nl-primary)] group-hover:underline">
                {cta} →
              </span>
            </Link>
          ),
        )}
      </div>
    </section>
  );
}
