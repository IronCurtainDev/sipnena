import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  BookOpen,
  ClipboardList,
  ExternalLink,
  FileJson,
  Files,
  GraduationCap,
  Link2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Feedback } from "@/components/app/feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RolesManagement } from "@/features/access/roles-management";
import {
  adminAreaPermissions,
  type Access,
} from "@/features/access/use-access";
import { AuditLogManagement } from "@/features/admin/audit-log-management";
import { FileManagement } from "@/features/admin/file-management";
import { UserManagement } from "@/features/admin/user-management";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { authClient } from "@/lib/auth/client";
import { AdminAccessGuard } from "./admin-access-guard";
import { AdminHubActionBanners } from "./admin-hub-alerts";
import { ADMIN_HUB_COPY } from "./admin-hub-strings";
import { getAdminOverview } from "./api-ops";
import { ADMIN_STUDENTS_COPY } from "./students-strings";

const apiTools = [
  { href: "/api/docs", label: "Swagger API docs", icon: BookOpen },
  {
    href: "/api/auth/open-api/generate-schema",
    label: "Raw Auth OpenAPI",
    icon: FileJson,
  },
  ...(import.meta.env.DEV
    ? [{ href: "/api/telescope", label: "Telescope", icon: Activity }]
    : []),
];

function AdminHubContent({
  access,
  currentUserId,
}: {
  access: Access;
  currentUserId: string;
}) {
  const copy = ADMIN_HUB_COPY;
  const studentCopy = ADMIN_STUDENTS_COPY;
  const overview = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: getAdminOverview,
  });

  const canTeachers = access.can("teacher:list");
  const canStudents = access.can("student:list");
  const canLinks = access.canAny("parent-link:list", "guardian-report:list");
  const showHubCards = canTeachers || canStudents || canLinks;

  const tabs = [
    {
      value: "users",
      label: "Users",
      icon: Users,
      visible: access.can("user:list"),
      content: <UserManagement currentUserId={currentUserId} />,
    },
    {
      value: "files",
      label: "Files",
      icon: Files,
      visible: access.can("file:list-any"),
      content: <FileManagement />,
    },
    {
      value: "roles",
      label: "Roles",
      icon: ShieldCheck,
      visible: access.can("role:list"),
      content: <RolesManagement />,
    },
    {
      value: "audit",
      label: "Audit log",
      icon: ClipboardList,
      visible: access.can("audit:list"),
      content: <AuditLogManagement />,
    },
  ].filter((tab) => tab.visible);

  const data = overview.data;
  const pendingCount = data?.parentLinks?.pendingRequests ?? 0;
  const openReportsCount = data?.guardianReports?.openReports ?? 0;
  const activeLinksCount = data?.parentLinks?.activeLinks ?? 0;

  return (
    <>
      <section className="rounded-3xl bg-[#111827] p-5 text-white shadow-sm sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.heroBadge}</span>
        </span>
        <h2 className="mt-2 text-xl font-extrabold sm:text-2xl">
          {copy.heroTitle}
        </h2>
        <p className="mt-1 text-sm text-slate-300">{copy.heroSub}</p>
      </section>

      {overview.isError ? <Feedback error={overview.error} /> : null}

      {data ? (
        <AdminHubActionBanners
          pendingRequestsCount={pendingCount}
          pendingRequests={data.parentLinks?.pendingPreview ?? []}
          openReportsCount={openReportsCount}
          openReports={data.guardianReports?.openPreview ?? []}
        />
      ) : null}

      {showHubCards ? (
        overview.isPending ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-48 rounded-3xl" />
            <Skeleton className="h-48 rounded-3xl" />
            <Skeleton className="h-48 rounded-3xl" />
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {canTeachers ? (
              <Link
                to="/admin/teachers"
                className="group flex flex-col justify-between rounded-3xl border border-slate-300 bg-white p-6 shadow-xs transition hover:border-amber-500"
                data-testid="admin-hub-teachers"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-900">
                      <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                      {data?.teachers?.total ?? 0} {copy.teacherCountLabel}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-[var(--sn-text-main)]">
                    {copy.teachersTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
                    {copy.teachersDesc}
                  </p>
                </div>
                <span className="mt-5 inline-flex min-h-[44px] items-center text-sm font-bold text-emerald-900 group-hover:underline">
                  {copy.teachersCta} →
                </span>
              </Link>
            ) : null}

            {canStudents ? (
              <Link
                to="/admin/students"
                className="group flex flex-col justify-between rounded-3xl border border-slate-300 bg-white p-6 shadow-xs transition hover:border-sky-500"
                data-testid="admin-hub-students"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-900">
                      <Users className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900">
                      {data?.students?.total ?? 0}{" "}
                      {studentCopy.studentCountLabel}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-[var(--sn-text-main)]">
                    {studentCopy.hubTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
                    {studentCopy.hubDesc}
                  </p>
                </div>
                <span className="mt-5 inline-flex min-h-[44px] items-center text-sm font-bold text-sky-900 group-hover:underline">
                  {studentCopy.hubCta} →
                </span>
              </Link>
            ) : null}

            {canLinks ? (
              <Link
                to="/admin/links"
                className="group flex flex-col justify-between rounded-3xl border border-slate-300 bg-white p-6 shadow-xs transition hover:border-amber-500"
                data-testid="admin-hub-links"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-900">
                      <Link2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                      {openReportsCount > 0
                        ? `${openReportsCount} ${openReportsCount === 1 ? "report" : "reports"}`
                        : pendingCount > 0
                          ? `${pendingCount} pending`
                          : `${activeLinksCount} linked`}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-[var(--sn-text-main)]">
                    Parent–child links
                  </h3>
                  <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
                    Verify parent link requests, manage active guardian links,
                    and resolve safety reports.
                  </p>
                </div>
                <span className="mt-5 inline-flex min-h-[44px] items-center text-sm font-bold text-amber-900 group-hover:underline">
                  Manage parent links →
                </span>
              </Link>
            ) : null}
          </section>
        )
      ) : null}

      {tabs[0] ? (
        <section className="space-y-4 rounded-3xl border border-slate-300 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
              Admin dashboard
            </h2>
            {access.can("api-docs:view") ? (
              <div className="flex flex-wrap gap-2">
                {apiTools.map(({ href, label, icon: Icon }) => (
                  <Button key={href} variant="outline" asChild>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      <Icon />
                      {label}
                      <ExternalLink className="text-muted-foreground" />
                    </a>
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
          <Tabs defaultValue={tabs[0].value} className="gap-6">
            <TabsList>
              {tabs.map(({ value, label, icon: Icon }) => (
                <TabsTrigger key={value} value={value} className="px-3">
                  <Icon />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.map(({ value, content }) => (
              <TabsContent key={value} value={value}>
                {content}
              </TabsContent>
            ))}
          </Tabs>
        </section>
      ) : null}
    </>
  );
}

export function AdminHubScreen() {
  const session = authClient.useSession();
  return (
    <SipNenaPortalShell title={ADMIN_HUB_COPY.pageTitle} roleOverride="admin">
      <AdminAccessGuard anyOf={adminAreaPermissions}>
        {(access) => (
          <AdminHubContent
            access={access}
            currentUserId={session.data?.user.id ?? ""}
          />
        )}
      </AdminAccessGuard>
    </SipNenaPortalShell>
  );
}
