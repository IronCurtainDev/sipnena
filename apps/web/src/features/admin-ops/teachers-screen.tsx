import type { AdminTeacher } from "@repo/contracts";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Ban,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Plus,
  SearchX,
  UserPlus,
} from "lucide-react";
import { useDeferredValue, useEffect, useState } from "react";
import { Feedback } from "@/components/app/feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Access } from "@/features/access/use-access";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { AdminAccessGuard } from "./admin-access-guard";
import { AdminStatCard } from "./admin-stat-card";
import { listAdminTeachers, setAdminTeacherStatus } from "./api-ops";
import { TEACHER_SAVED_TOAST_KEY } from "./teacher-form-screen";
import { ADMIN_TEACHERS_COPY } from "./teachers-strings";
import { TeachersTable } from "./teachers-table";
import { TeachersToolbar, type TeacherFilter } from "./teachers-toolbar";

function AdminTeachersContent({
  access,
  showToast,
}: {
  access: Access;
  showToast: (message: string) => void;
}) {
  const copy = ADMIN_TEACHERS_COPY;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TeacherFilter>("all");
  const [actionError, setActionError] = useState<unknown>(null);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    const savedToast = sessionStorage.getItem(TEACHER_SAVED_TOAST_KEY);
    if (savedToast) {
      sessionStorage.removeItem(TEACHER_SAVED_TOAST_KEY);
      showToast(savedToast);
    }
  }, [showToast]);

  const query = useInfiniteQuery({
    queryKey: ["admin", "teachers", { search: deferredSearch, status: filter }],
    queryFn: ({ pageParam }) =>
      listAdminTeachers({
        search: deferredSearch,
        status: filter,
        cursor: pageParam,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.meta.nextCursor,
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: AdminTeacher["status"];
    }) => setAdminTeacherStatus(id, status),
    onSuccess: (updated) => {
      setActionError(null);
      showToast(
        updated.status === "disabled" ? copy.disabledToast : copy.enabledToast,
      );
    },
    onError: (err) => setActionError(err),
  });

  const rows = query.data?.pages.flatMap((page) => page.data) ?? [];
  const summary = query.data?.pages[0]?.summary ?? {
    total: 0,
    active: 0,
    disabled: 0,
    subjectsCount: 0,
  };
  const filtering = search.trim().length > 0 || filter !== "all";
  const busyId = statusMutation.isPending
    ? (statusMutation.variables?.id ?? null)
    : null;

  return (
    <>
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
            {copy.heading}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--sn-text-secondary)]">
            {copy.sub}
          </p>
        </div>
        {access.can("teacher:create") ? (
          <Link
            to="/admin/teachers/new"
            data-testid="admin-add-teacher"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-5 text-base font-extrabold text-white"
          >
            <Plus className="h-4 w-4" />
            {copy.createBtn}
          </Link>
        ) : null}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard
          icon={GraduationCap}
          label={copy.statTotal}
          value={summary.total}
          tone="bg-[#0B3B3C] text-amber-300"
        />
        <AdminStatCard
          icon={CheckCircle2}
          label={copy.statActive}
          value={summary.active}
          tone="bg-emerald-100 text-emerald-800"
        />
        <AdminStatCard
          icon={Ban}
          label={copy.statDisabled}
          value={summary.disabled}
          tone="bg-slate-200 text-slate-700"
        />
        <AdminStatCard
          icon={BookOpen}
          label={copy.statSubjects}
          value={summary.subjectsCount}
          tone="bg-sky-100 text-sky-800"
        />
      </section>

      <TeachersToolbar
        copy={copy}
        search={search}
        filter={filter}
        onSearch={setSearch}
        onFilter={setFilter}
        onReset={() => {
          setSearch("");
          setFilter("all");
        }}
      />

      <Feedback error={actionError} />

      {query.isPending ? (
        <Skeleton className="h-56 w-full rounded-2xl" />
      ) : query.isError ? (
        <Feedback error={query.error} />
      ) : summary.total === 0 ? (
        <section className="rounded-3xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center">
          <UserPlus className="mx-auto h-10 w-10 text-[var(--sn-text-muted)]" />
          <h3 className="mt-3 text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.emptyTitle}
          </h3>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {copy.emptyDesc}
          </p>
        </section>
      ) : rows.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center">
          <SearchX className="mx-auto h-10 w-10 text-[var(--sn-text-muted)]" />
          <h3 className="mt-3 text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.noMatchesTitle}
          </h3>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {copy.noMatchesDesc}
          </p>
          {filtering ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
              className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-[var(--sn-border)] px-4 text-sm font-bold"
            >
              {copy.clearFiltersBtn}
            </button>
          ) : null}
        </section>
      ) : (
        <>
          <TeachersTable
            copy={copy}
            teachers={rows}
            canUpdate={access.can("teacher:update")}
            canDisable={access.can("teacher:disable")}
            canEnable={access.can("teacher:enable")}
            busyId={busyId}
            onToggleStatus={(teacher) =>
              statusMutation.mutate({
                id: teacher.id,
                status: teacher.status === "active" ? "disabled" : "active",
              })
            }
          />
          {query.hasNextPage ? (
            <div className="flex justify-center">
              <Button
                variant="outline"
                disabled={query.isFetchingNextPage}
                onClick={() => void query.fetchNextPage()}
              >
                {query.isFetchingNextPage ? "Loading…" : "Load more"}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}

export function AdminTeachersScreen() {
  const { toast, showToast } = useToastMessage();
  return (
    <SipNenaPortalShell
      title={ADMIN_TEACHERS_COPY.pageTitle}
      roleOverride="admin"
      toastMessage={toast}
    >
      <AdminAccessGuard anyOf={["teacher:list"]}>
        {(access) => (
          <AdminTeachersContent access={access} showToast={showToast} />
        )}
      </AdminAccessGuard>
    </SipNenaPortalShell>
  );
}
