import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  SearchX,
  Users,
  UserPlus,
} from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { StudentDetailDrawer } from "@/features/teacher/student-detail-drawer";
import { usePrototypeState } from "@/lib/prototype-state";
import { AdminStatCard } from "./admin-stat-card";
import { summarizeStudent } from "./student-overview";
import { StudentsTable } from "./students-table";
import { StudentsToolbar, type StudentRiskFilter } from "./students-toolbar";
import { ADMIN_STUDENTS_COPY } from "./students-strings";

export function AdminStudentsScreen() {
  const { store } = useCoursesStore();
  const { state } = usePrototypeState();
  const copy = ADMIN_STUDENTS_COPY;
  const pendingLinkCount = state.parentLinkRequests.filter(
    (r) => r.status === "pending",
  ).length;
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("all");
  const [medium, setMedium] = useState("all");
  const [risk, setRisk] = useState<StudentRiskFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const query = search.trim().toLowerCase();
  const rows = store.students
    .map((student) => ({
      student,
      summary: summarizeStudent(store, student.id),
    }))
    .filter(({ student, summary }) => {
      if (query) {
        const haystack = `${student.name} ${student.email}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (grade !== "all" && String(student.grade) !== grade) return false;
      if (medium !== "all" && student.medium !== medium) return false;
      if (risk === "at-risk" && !summary.atRisk) return false;
      if (risk === "on-track" && summary.atRisk) return false;
      return true;
    })
    .sort(
      (a, b) =>
        Number(b.summary.atRisk) - Number(a.summary.atRisk) ||
        a.student.name.localeCompare(b.student.name),
    );

  const all = store.students.map((student) => ({
    student,
    summary: summarizeStudent(store, student.id),
  }));
  const atRisk = all.filter((row) => row.summary.atRisk).length;
  const activeThisWeek = all.filter(
    (row) => row.summary.inactiveDays !== null && row.summary.inactiveDays < 7,
  ).length;
  const filtering =
    query.length > 0 || grade !== "all" || medium !== "all" || risk !== "all";
  const selected =
    store.students.find((student) => student.id === selectedId) ?? null;
  const reset = () => {
    setSearch("");
    setGrade("all");
    setMedium("all");
    setRisk("all");
  };

  return (
    <SipNenaPortalShell title={copy.pageTitle} roleOverride="admin">
      <div className="flex justify-end">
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
      </div>
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
            {copy.heading}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--sn-text-secondary)]">
            {copy.sub}
          </p>
        </div>
        <span className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-text-main)] sm:self-auto">
          <Users className="h-4 w-4" />
          {all.length} {copy.studentCountLabel}
        </span>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard
          icon={Users}
          label={copy.statTotal}
          value={all.length}
          tone="bg-[var(--sn-primary)] text-white"
        />
        <AdminStatCard
          icon={CheckCircle2}
          label={copy.statOnTrack}
          value={all.length - atRisk}
          tone="bg-emerald-100 text-emerald-800"
        />
        <AdminStatCard
          icon={AlertTriangle}
          label={copy.statAtRisk}
          value={atRisk}
          tone="bg-amber-100 text-amber-900"
        />
        <AdminStatCard
          icon={Activity}
          label={copy.statActive}
          value={activeThisWeek}
          tone="bg-sky-100 text-sky-800"
        />
      </section>

      <StudentsToolbar
        copy={copy}
        search={search}
        grade={grade}
        medium={medium}
        risk={risk}
        onSearch={setSearch}
        onGrade={setGrade}
        onMedium={setMedium}
        onRisk={setRisk}
        onReset={reset}
      />

      {store.students.length === 0 ? (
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
        <StudentsTable
          copy={copy}
          rows={rows}
          onView={(student) => setSelectedId(student.id)}
        />
      )}

      <StudentDetailDrawer
        store={store}
        student={selected}
        onClose={() => setSelectedId(null)}
      />
    </SipNenaPortalShell>
  );
}
