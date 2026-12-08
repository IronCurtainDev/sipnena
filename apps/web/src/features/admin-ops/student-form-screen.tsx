import type { AdminStudent } from "@repo/contracts";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, UserX } from "lucide-react";
import { useState } from "react";
import { Feedback } from "@/components/app/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useOptionalRouteParam } from "@/lib/route-params";
import { AdminAccessGuard } from "./admin-access-guard";
import {
  createAdminStudent,
  getAdminStudent,
  updateAdminStudent,
} from "./api-ops";
import {
  StudentFormFields,
  type StudentFormValues,
} from "./student-form-fields";
import { ADMIN_STUDENTS_COPY } from "./students-strings";

export const STUDENT_SAVED_TOAST_KEY = "sn_admin_student_saved_toast";

function toValues(student?: AdminStudent | null): StudentFormValues {
  return {
    name: student?.name ?? "",
    email: student?.email ?? "",
    grade: student?.grade ?? 10,
    medium: student?.medium ?? "si",
    phone: student?.phone ?? "",
    notes: student?.notes ?? "",
  };
}

function StudentFormBody({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: AdminStudent | null;
}) {
  const navigate = useNavigate();
  const copy = ADMIN_STUDENTS_COPY;
  const [values, setValues] = useState<StudentFormValues>(() =>
    toValues(initial),
  );
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      if (mode === "create") {
        return createAdminStudent({
          name: values.name,
          email: values.email,
          grade: values.grade,
          medium: values.medium,
          phone: values.phone || undefined,
          notes: values.notes || undefined,
        });
      }
      return updateAdminStudent(initial!.id, {
        name: values.name,
        email: values.email,
        grade: values.grade,
        medium: values.medium,
        phone: values.phone || null,
        notes: values.notes || null,
      });
    },
    onSuccess: () => {
      sessionStorage.setItem(
        STUDENT_SAVED_TOAST_KEY,
        mode === "create" ? copy.createdToast : copy.updatedToast,
      );
      void navigate({ to: "/admin/students" });
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Could not save student.");
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        mutation.mutate();
      }}
      className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs sm:p-6"
      data-testid="admin-student-form"
    >
      <StudentFormFields copy={copy} values={values} onChange={setValues} />

      {error ? (
        <p className="mt-4 text-sm font-semibold text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[var(--nl-border)] pt-4">
        <Link
          to="/admin/students"
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--nl-border)] px-5 text-sm font-bold text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
        >
          {copy.cancelBtn}
        </Link>
        <button
          type="submit"
          disabled={mutation.isPending}
          data-testid="admin-student-save"
          className="inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-6 text-sm font-extrabold text-white disabled:opacity-50"
        >
          {mutation.isPending ? "Saving…" : copy.saveBtn}
        </button>
      </div>
    </form>
  );
}

export function AdminStudentNewScreen() {
  const copy = ADMIN_STUDENTS_COPY;
  const title = copy.dialogCreateTitle;

  return (
    <NenaLokaPortalShell title={title} roleOverride="admin">
      <AdminAccessGuard anyOf={["student:create"]}>
        {() => (
          <>
            <div>
              <Link
                to="/admin/students"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--nl-primary)] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {copy.backToStudents}
              </Link>
              <h2 className="mt-2 text-2xl font-extrabold text-[var(--nl-text-main)]">
                {title}
              </h2>
            </div>
            <StudentFormBody key="new" mode="create" initial={null} />
          </>
        )}
      </AdminAccessGuard>
    </NenaLokaPortalShell>
  );
}

function AdminStudentEditBody({ studentId }: { studentId: string }) {
  const copy = ADMIN_STUDENTS_COPY;
  const studentQuery = useQuery({
    queryKey: ["admin", "students", studentId],
    queryFn: () => getAdminStudent(studentId),
    enabled: Boolean(studentId),
  });

  if (studentQuery.isPending) {
    return <Skeleton className="h-72 w-full rounded-3xl" />;
  }
  if (studentQuery.isError) {
    return (
      <div className="space-y-4">
        <Feedback error={studentQuery.error} />
        <section className="rounded-3xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center">
          <UserX className="mx-auto h-10 w-10 text-[var(--nl-text-muted)]" />
          <h3 className="mt-3 text-lg font-extrabold text-[var(--nl-text-main)]">
            {copy.notFoundTitle}
          </h3>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
            {copy.notFoundDesc}
          </p>
          <Link
            to="/admin/students"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-extrabold text-white"
          >
            {copy.backToStudents}
          </Link>
        </section>
      </div>
    );
  }
  return (
    <StudentFormBody
      key={studentQuery.data.id}
      mode="edit"
      initial={studentQuery.data}
    />
  );
}

export function AdminStudentEditScreen() {
  const studentId = useOptionalRouteParam("studentId") ?? "";
  const copy = ADMIN_STUDENTS_COPY;
  const title = copy.dialogEditTitle;

  return (
    <NenaLokaPortalShell title={title} roleOverride="admin">
      <AdminAccessGuard anyOf={["student:update"]}>
        {() => (
          <>
            <div>
              <Link
                to="/admin/students"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--nl-primary)] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {copy.backToStudents}
              </Link>
              <h2 className="mt-2 text-2xl font-extrabold text-[var(--nl-text-main)]">
                {title}
              </h2>
            </div>
            <AdminStudentEditBody studentId={studentId} />
          </>
        )}
      </AdminAccessGuard>
    </NenaLokaPortalShell>
  );
}
