import { useState } from "react";
import {
  Ban,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Plus,
  SearchX,
  UserPlus,
} from "lucide-react";
import {
  createTeacher,
  setTeacherStatus,
  updateTeacher,
  useCoursesStore,
  type TeacherAccount,
  TeacherMutationError,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import {
  parseSubjects,
  TeachersDialog,
  type TeacherFormValues,
} from "./teachers-dialog";
import { TeachersTable } from "./teachers-table";
import { TeachersToolbar, type TeacherFilter } from "./teachers-toolbar";
import { ADMIN_TEACHERS_COPY } from "./teachers-strings";
import { AdminStatCard } from "./admin-stat-card";

export function AdminTeachersScreen() {
  // The admin area is English-only, regardless of the portal language.
  const lang = "en" as const;
  const setLang = () => {};
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const copy = ADMIN_TEACHERS_COPY[lang];
  const [dialog, setDialog] = useState<"create" | TeacherAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TeacherFilter>("all");

  const query = search.trim().toLowerCase();
  const visible = store.teachers.filter((teacher) => {
    if (filter !== "all" && teacher.status !== filter) return false;
    if (!query) return true;
    return (
      teacher.name.toLowerCase().includes(query) ||
      teacher.email.toLowerCase().includes(query) ||
      teacher.subjects.some((subject) => subject.toLowerCase().includes(query))
    );
  });
  const activeCount = store.teachers.filter(
    (t) => t.status === "active",
  ).length;
  const subjectCount = new Set(store.teachers.flatMap((t) => t.subjects)).size;
  const courseCounts = new Map<string, number>();
  for (const course of store.courses) {
    courseCounts.set(
      course.teacherId,
      (courseCounts.get(course.teacherId) ?? 0) + 1,
    );
  }
  const filtering = query.length > 0 || filter !== "all";

  const handleSave = (values: TeacherFormValues) => {
    setError(null);
    try {
      const subjects = parseSubjects(values.subjects);
      if (dialog === "create") {
        createTeacher({ ...values, subjects });
        showToast(copy.createdToast);
      } else if (dialog) {
        updateTeacher(dialog.id, {
          ...values,
          subjects,
          password: values.password || undefined,
        });
        showToast(copy.updatedToast);
      }
      setDialog(null);
    } catch (err) {
      setError(
        err instanceof TeacherMutationError ? err.message : copy.errorGeneric,
      );
    }
  };

  const toggleStatus = (teacher: TeacherAccount) => {
    const next = teacher.status === "active" ? "disabled" : "active";
    setTeacherStatus(teacher.id, next);
    showToast(next === "disabled" ? copy.disabledToast : copy.enabledToast);
  };

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.pageTitle}
      roleOverride="admin"
      toastMessage={toast}
    >
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
            {copy.heading}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--sn-text-secondary)]">
            {copy.sub}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setDialog("create");
          }}
          data-testid="admin-add-teacher"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-5 text-base font-extrabold text-white"
        >
          <Plus className="h-4 w-4" />
          {copy.createBtn}
        </button>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard
          icon={GraduationCap}
          label={copy.statTotal}
          value={store.teachers.length}
          tone="bg-[#0B3B3C] text-amber-300"
        />
        <AdminStatCard
          icon={CheckCircle2}
          label={copy.statActive}
          value={activeCount}
          tone="bg-emerald-100 text-emerald-800"
        />
        <AdminStatCard
          icon={Ban}
          label={copy.statDisabled}
          value={store.teachers.length - activeCount}
          tone="bg-slate-200 text-slate-700"
        />
        <AdminStatCard
          icon={BookOpen}
          label={copy.statSubjects}
          value={subjectCount}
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

      {store.teachers.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center">
          <UserPlus className="mx-auto h-10 w-10 text-[var(--sn-text-muted)]" />
          <h3 className="mt-3 text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.emptyTitle}
          </h3>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {copy.emptyDesc}
          </p>
        </section>
      ) : visible.length === 0 ? (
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
        <TeachersTable
          copy={copy}
          teachers={visible}
          courseCounts={courseCounts}
          onEdit={(teacher) => {
            setError(null);
            setDialog(teacher);
          }}
          onToggleStatus={toggleStatus}
        />
      )}

      {dialog ? (
        <TeachersDialog
          copy={copy}
          mode={dialog === "create" ? "create" : "edit"}
          initial={dialog === "create" ? null : dialog}
          error={error}
          onClose={() => setDialog(null)}
          onSave={handleSave}
        />
      ) : null}
    </SipNenaPortalShell>
  );
}
