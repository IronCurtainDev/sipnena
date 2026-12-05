import type { AdminStudent, AdminStudentMedium } from "@repo/contracts";
import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Ban,
  CheckCircle2,
  Link2,
  Plus,
  SearchX,
  UserPlus,
  Users,
} from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Feedback } from "@/components/app/feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Access } from "@/features/access/use-access";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { AdminAccessGuard } from "./admin-access-guard";
import { AdminStatCard } from "./admin-stat-card";
import {
  getAdminOverview,
  listAdminStudents,
  setAdminStudentStatus,
} from "./api-ops";
import { AdminStudentDetailDrawer } from "./student-detail-drawer";
import { StudentFormDialog } from "./student-form-dialog";
import { ADMIN_STUDENTS_COPY } from "./students-strings";
import { StudentsTable } from "./students-table";
import { StudentsToolbar, type StudentStatusFilter } from "./students-toolbar";

function AdminStudentsContent({
  access,
  showToast,
}: {
  access: Access;
  showToast: (message: string) => void;
}) {
  const copy = ADMIN_STUDENTS_COPY;
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("all");
  const [medium, setMedium] = useState<"all" | AdminStudentMedium>("all");
  const [status, setStatus] = useState<StudentStatusFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminStudent | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const deferredSearch = useDeferredValue(search);

  const overview = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: getAdminOverview,
    enabled: access.can("parent-link:list"),
  });

  const query = useInfiniteQuery({
    queryKey: [
      "admin",
      "students",
      { search: deferredSearch, grade, medium, status },
    ],
    queryFn: ({ pageParam }) =>
      listAdminStudents({
        search: deferredSearch,
        grade,
        medium,
        status,
        cursor: pageParam,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.meta.nextCursor,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, next }: { id: string; next: AdminStudent["status"] }) =>
      setAdminStudentStatus(id, next),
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
    linkedToParent: 0,
  };
  const pendingLinkCount = overview.data?.parentLinks?.pendingRequests ?? 0;
  const filtering =
    search.trim().length > 0 ||
    grade !== "all" ||
    medium !== "all" ||
    status !== "all";
  const busyId = statusMutation.isPending
    ? (statusMutation.variables?.id ?? null)
    : null;
  const reset = () => {
    setSearch("");
    setGrade("all");
    setMedium("all");
    setStatus("all");
  };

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
        <div className="flex flex-wrap items-center gap-2">
          {access.canAny("parent-link:list", "guardian-report:list") ? (
            <Link
              to="/admin/links"
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-primary)]"
              data-testid="admin-students-to-links"
            >
              <span>Parent links</span>
              {pendingLinkCount > 0 ? (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
                  {pendingLinkCount} pending
                </span>
              ) : null}
              <span>→</span>
            </Link>
          ) : null}
          {access.can("student:create") ? (
            <button
              type="button"
              data-testid="admin-add-student"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-5 text-sm font-extrabold text-white"
            >
              <Plus className="h-4 w-4" />
              {copy.createBtn}
            </button>
          ) : null}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard
          icon={Users}
          label={copy.statTotal}
          value={summary.total}
          tone="bg-[var(--sn-primary)] text-white"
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
          icon={Link2}
          label={copy.statLinked}
          value={summary.linkedToParent}
          tone="bg-sky-100 text-sky-800"
        />
      </section>

      <StudentsToolbar
        copy={copy}
        search={search}
        grade={grade}
        medium={medium}
        status={status}
        onSearch={setSearch}
        onGrade={setGrade}
        onMedium={setMedium}
        onStatus={setStatus}
        onReset={reset}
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
              onClick={reset}
              className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-[var(--sn-border)] px-4 text-sm font-bold"
            >
              {copy.clearFiltersBtn}
            </button>
          ) : null}
        </section>
      ) : (
        <>
          <StudentsTable
            copy={copy}
            students={rows}
            canGet={access.can("student:get")}
            canUpdate={access.can("student:update")}
            canDisable={access.can("student:disable")}
            canEnable={access.can("student:enable")}
            busyId={busyId}
            onView={(student) => setSelectedId(student.id)}
            onEdit={(student) => {
              setEditing(student);
              setFormOpen(true);
            }}
            onToggleStatus={(student) =>
              statusMutation.mutate({
                id: student.id,
                next: student.status === "active" ? "disabled" : "active",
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

      <AdminStudentDetailDrawer
        studentId={selectedId}
        onClose={() => setSelectedId(null)}
      />

      {formOpen ? (
        <StudentFormDialog
          key={editing?.id ?? "new"}
          open
          student={editing}
          onClose={() => setFormOpen(false)}
          onSaved={(msg) => showToast(msg)}
        />
      ) : null}
    </>
  );
}

export function AdminStudentsScreen() {
  const { toast, showToast } = useToastMessage();
  return (
    <SipNenaPortalShell
      title={ADMIN_STUDENTS_COPY.pageTitle}
      roleOverride="admin"
      toastMessage={toast}
    >
      <AdminAccessGuard anyOf={["student:list"]}>
        {(access) => (
          <AdminStudentsContent access={access} showToast={showToast} />
        )}
      </AdminAccessGuard>
    </SipNenaPortalShell>
  );
}
