import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, UserX } from "lucide-react";
import { useOptionalRouteParam } from "@/lib/route-params";
import { normalizeSubjectsList } from "@/lib/subjects";
import {
  createTeacher,
  updateTeacher,
  useCoursesStore,
  type TeacherAccount,
  TeacherMutationError,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { syncTeacherAuthAccount } from "./teacher-auth-sync";
import {
  TeacherFormFields,
  type TeacherFormValues,
} from "./teacher-form-fields";
import { ADMIN_TEACHERS_COPY } from "./teachers-strings";

export const TEACHER_SAVED_TOAST_KEY = "sn_admin_teacher_saved_toast";

function toValues(teacher?: TeacherAccount | null): TeacherFormValues {
  return {
    name: teacher?.name ?? "",
    email: teacher?.email ?? "",
    subjects: normalizeSubjectsList(teacher?.subjects ?? []),
    bio: teacher?.bio ?? "",
    phone: teacher?.phone ?? "",
    avatarInitials: teacher?.avatarInitials ?? "",
    avatarUrl: teacher?.avatarUrl,
  };
}

function TeacherFormBody({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: TeacherAccount | null;
}) {
  const navigate = useNavigate();
  const copy = ADMIN_TEACHERS_COPY;
  const [values, setValues] = useState<TeacherFormValues>(() =>
    toValues(initial),
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      const subjects = normalizeSubjectsList(values.subjects);
      if (mode === "create") {
        createTeacher({ ...values, subjects });
        await syncTeacherAuthAccount({
          name: values.name,
          email: values.email,
        });
        sessionStorage.setItem(TEACHER_SAVED_TOAST_KEY, copy.createdToast);
      } else if (initial) {
        updateTeacher(initial.id, {
          ...values,
          subjects,
          avatarUrl: values.avatarUrl ?? "",
        });
        await syncTeacherAuthAccount({
          name: values.name,
          email: values.email,
        });
        sessionStorage.setItem(TEACHER_SAVED_TOAST_KEY, copy.updatedToast);
      }
      void navigate({ to: "/admin/teachers" });
    } catch (err) {
      setError(
        err instanceof TeacherMutationError ? err.message : copy.errorGeneric,
      );
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6"
    >
      <TeacherFormFields copy={copy} values={values} onChange={setValues} />

      {error ? (
        <p className="mt-4 text-sm font-semibold text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[var(--sn-border)] pt-4">
        <Link
          to="/admin/teachers"
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--sn-border)] px-5 text-sm font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-cream)]"
        >
          {copy.cancelBtn}
        </Link>
        <button
          type="submit"
          data-testid="admin-teacher-save"
          className="inline-flex min-h-11 items-center rounded-xl bg-[var(--sn-primary)] px-6 text-sm font-extrabold text-white"
        >
          {copy.saveBtn}
        </button>
      </div>
    </form>
  );
}

export function AdminTeacherNewScreen() {
  const copy = ADMIN_TEACHERS_COPY;
  const title = copy.dialogCreateTitle;

  return (
    <SipNenaPortalShell title={title} roleOverride="admin">
      <div>
        <Link
          to="/admin/teachers"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--sn-primary)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.backToTeachers}
        </Link>
        <h2 className="mt-2 text-2xl font-extrabold text-[var(--sn-text-main)]">
          {title}
        </h2>
      </div>
      <TeacherFormBody key="new" mode="create" initial={null} />
    </SipNenaPortalShell>
  );
}

export function AdminTeacherEditScreen() {
  const teacherId = useOptionalRouteParam("teacherId");
  const { store } = useCoursesStore();
  const copy = ADMIN_TEACHERS_COPY;
  const teacher = store.teachers.find((t) => t.id === teacherId) ?? null;
  const title = copy.dialogEditTitle;

  return (
    <SipNenaPortalShell title={title} roleOverride="admin">
      <div>
        <Link
          to="/admin/teachers"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--sn-primary)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.backToTeachers}
        </Link>
        <h2 className="mt-2 text-2xl font-extrabold text-[var(--sn-text-main)]">
          {title}
        </h2>
      </div>

      {!teacher ? (
        <section className="rounded-3xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center">
          <UserX className="mx-auto h-10 w-10 text-[var(--sn-text-muted)]" />
          <h3 className="mt-3 text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.notFoundTitle}
          </h3>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {copy.notFoundDesc}
          </p>
          <Link
            to="/admin/teachers"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--sn-primary)] px-5 text-sm font-extrabold text-white"
          >
            {copy.backToTeachers}
          </Link>
        </section>
      ) : (
        <TeacherFormBody key={teacher.id} mode="edit" initial={teacher} />
      )}
    </SipNenaPortalShell>
  );
}
