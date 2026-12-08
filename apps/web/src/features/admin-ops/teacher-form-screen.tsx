import type { AdminTeacher } from "@repo/contracts";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, UserX } from "lucide-react";
import { useState } from "react";
import { Feedback } from "@/components/app/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useOptionalRouteParam } from "@/lib/route-params";
import { normalizeSubjectsList } from "@/lib/subjects";
import { AdminAccessGuard } from "./admin-access-guard";
import {
  createAdminTeacher,
  getAdminTeacher,
  updateAdminTeacher,
} from "./api-ops";
import {
  TeacherFormFields,
  type TeacherFormValues,
} from "./teacher-form-fields";
import { ADMIN_TEACHERS_COPY } from "./teachers-strings";

export const TEACHER_SAVED_TOAST_KEY = "sn_admin_teacher_saved_toast";

function toValues(teacher?: AdminTeacher | null): TeacherFormValues {
  return {
    name: teacher?.name ?? "",
    email: teacher?.email ?? "",
    subjects: normalizeSubjectsList(teacher?.subjects ?? []),
    bio: teacher?.bio ?? "",
    phone: teacher?.phone ?? "",
    avatarInitials: teacher?.avatarInitials ?? "",
    avatarUrl: teacher?.avatarUrl ?? undefined,
  };
}

function TeacherFormBody({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: AdminTeacher | null;
}) {
  const navigate = useNavigate();
  const copy = ADMIN_TEACHERS_COPY;
  const [values, setValues] = useState<TeacherFormValues>(() =>
    toValues(initial),
  );
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const subjects = normalizeSubjectsList(values.subjects);
      if (mode === "create") {
        return createAdminTeacher({
          name: values.name,
          email: values.email,
          subjects,
          bio: values.bio || undefined,
          phone: values.phone || undefined,
          avatarInitials: values.avatarInitials || undefined,
          avatarUrl: values.avatarUrl || undefined,
        });
      }
      return updateAdminTeacher(initial!.id, {
        name: values.name,
        email: values.email,
        subjects,
        bio: values.bio || null,
        phone: values.phone || null,
        avatarInitials: values.avatarInitials || "",
        avatarUrl: values.avatarUrl ?? null,
      });
    },
    onSuccess: () => {
      sessionStorage.setItem(
        TEACHER_SAVED_TOAST_KEY,
        mode === "create" ? copy.createdToast : copy.updatedToast,
      );
      void navigate({ to: "/admin/teachers" });
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : copy.errorGeneric);
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    mutation.mutate();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs sm:p-6"
    >
      <TeacherFormFields copy={copy} values={values} onChange={setValues} />

      {error ? (
        <p className="mt-4 text-sm font-semibold text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[var(--nl-border)] pt-4">
        <Link
          to="/admin/teachers"
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--nl-border)] px-5 text-sm font-bold text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
        >
          {copy.cancelBtn}
        </Link>
        <button
          type="submit"
          disabled={mutation.isPending}
          data-testid="admin-teacher-save"
          className="inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-6 text-sm font-extrabold text-white disabled:opacity-50"
        >
          {mutation.isPending ? "Saving…" : copy.saveBtn}
        </button>
      </div>
    </form>
  );
}

export function AdminTeacherNewScreen() {
  const copy = ADMIN_TEACHERS_COPY;
  const title = copy.dialogCreateTitle;

  return (
    <NenaLokaPortalShell title={title} roleOverride="admin">
      <AdminAccessGuard anyOf={["teacher:create"]}>
        {() => (
          <>
            <div>
              <Link
                to="/admin/teachers"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--nl-primary)] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {copy.backToTeachers}
              </Link>
              <h2 className="mt-2 text-2xl font-extrabold text-[var(--nl-text-main)]">
                {title}
              </h2>
            </div>
            <TeacherFormBody key="new" mode="create" initial={null} />
          </>
        )}
      </AdminAccessGuard>
    </NenaLokaPortalShell>
  );
}

function AdminTeacherEditBody({ teacherId }: { teacherId: string }) {
  const copy = ADMIN_TEACHERS_COPY;
  const teacherQuery = useQuery({
    queryKey: ["admin", "teachers", teacherId],
    queryFn: () => getAdminTeacher(teacherId),
    enabled: Boolean(teacherId),
  });

  if (teacherQuery.isPending) {
    return <Skeleton className="h-72 w-full rounded-3xl" />;
  }
  if (teacherQuery.isError) {
    return (
      <div className="space-y-4">
        <Feedback error={teacherQuery.error} />
        <section className="rounded-3xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center">
          <UserX className="mx-auto h-10 w-10 text-[var(--nl-text-muted)]" />
          <h3 className="mt-3 text-lg font-extrabold text-[var(--nl-text-main)]">
            {copy.notFoundTitle}
          </h3>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
            {copy.notFoundDesc}
          </p>
          <Link
            to="/admin/teachers"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-extrabold text-white"
          >
            {copy.backToTeachers}
          </Link>
        </section>
      </div>
    );
  }
  return (
    <TeacherFormBody
      key={teacherQuery.data.id}
      mode="edit"
      initial={teacherQuery.data}
    />
  );
}

export function AdminTeacherEditScreen() {
  const teacherId = useOptionalRouteParam("teacherId") ?? "";
  const copy = ADMIN_TEACHERS_COPY;
  const title = copy.dialogEditTitle;

  return (
    <NenaLokaPortalShell title={title} roleOverride="admin">
      <AdminAccessGuard anyOf={["teacher:update"]}>
        {() => (
          <>
            <div>
              <Link
                to="/admin/teachers"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--nl-primary)] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {copy.backToTeachers}
              </Link>
              <h2 className="mt-2 text-2xl font-extrabold text-[var(--nl-text-main)]">
                {title}
              </h2>
            </div>
            <AdminTeacherEditBody teacherId={teacherId} />
          </>
        )}
      </AdminAccessGuard>
    </NenaLokaPortalShell>
  );
}
