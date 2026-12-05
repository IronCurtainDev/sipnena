import {
  Activity,
  BookOpen,
  ExternalLink,
  FileJson,
  Files,
  GraduationCap,
  Link2,
  LogIn,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCoursesStore } from "@/data/courses";
import { RolesManagement } from "@/features/access/roles-management";
import { useAccess } from "@/features/access/use-access";
import { FileManagement } from "@/features/admin/file-management";
import { UserManagement } from "@/features/admin/user-management";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { authClient } from "@/lib/auth/client";
import { usePrototypeState } from "@/lib/prototype-state";
import { ADMIN_HUB_COPY } from "./admin-hub-strings";
import { AdminHubActionBanners } from "./admin-hub-alerts";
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

export function AdminHubScreen() {
  const { store } = useCoursesStore();
  const { state } = usePrototypeState();
  const session = authClient.useSession();
  const access = useAccess();
  const copy = ADMIN_HUB_COPY;
  const studentCopy = ADMIN_STUDENTS_COPY;
  const teacherCount = store.teachers.length;
  const studentCount = store.students.length;
  const parentLinkCount = state.parentGuardianLinks.length;
  const pendingRequests = state.parentLinkRequests.filter(
    (r) => r.status === "pending",
  );
  const openReports = state.parentGuardianReports.filter(
    (r) => r.status === "open",
  );
  const pendingLinkRequests = pendingRequests.length;
  const openReportsCount = openReports.length;

  const isSignedIn = Boolean(session.data?.user);
  const accessReady = isSignedIn && !access.pending && !access.error;
  const tabs = accessReady
    ? [
        {
          value: "users",
          label: "Users",
          icon: Users,
          visible: access.can("user:list"),
          content: (
            <UserManagement currentUserId={session.data?.user.id ?? ""} />
          ),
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
      ].filter((tab) => tab.visible)
    : [];

  return (
    <SipNenaPortalShell title={copy.pageTitle} roleOverride="admin">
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

      <AdminHubActionBanners
        pendingRequests={pendingRequests}
        openReports={openReports}
        guardians={state.parentGuardians}
      />

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
                {teacherCount} {copy.teacherCountLabel}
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
                {studentCount} {studentCopy.studentCountLabel}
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
                  : pendingLinkRequests > 0
                    ? `${pendingLinkRequests} pending`
                    : `${parentLinkCount} linked`}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[var(--sn-text-main)]">
              Parent–child links
            </h3>
            <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
              Connect parent accounts to their children so guardians can track
              course progress and missed deadlines.
            </p>
          </div>
          <span className="mt-5 inline-flex min-h-[44px] items-center text-sm font-bold text-amber-900 group-hover:underline">
            Manage parent links →
          </span>
        </Link>
      </section>

      {isSignedIn && accessReady && tabs[0] ? (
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
      ) : isSignedIn && accessReady ? (
        <section className="rounded-3xl border border-slate-300 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            Admin dashboard
          </h2>
          <EmptyState
            icon={ShieldAlert}
            title={copy.noAccessTitle}
            description={copy.noAccessDesc}
          />
        </section>
      ) : (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-300 bg-white p-5 shadow-xs sm:p-6">
          <div>
            <h2 className="text-base font-extrabold text-[var(--sn-text-main)]">
              {copy.accountHeading}
            </h2>
            <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
              {copy.accountDesc}
            </p>
          </div>
          <Link
            to="/login/admin"
            search={{ redirect: "/admin" }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#111827] px-4 text-sm font-bold text-amber-300 hover:bg-slate-800"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{copy.signInLink}</span>
          </Link>
        </section>
      )}
    </SipNenaPortalShell>
  );
}
