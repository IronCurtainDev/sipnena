import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { grantCourseEnrollment } from "./api-courses-ops";
import { teacherKeys } from "./teacher-query-keys";

export function AssignStudentPanel({
  courseId,
  onToast,
}: {
  courseId: string;
  onToast: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");

  const assignMutation = useMutation({
    mutationFn: (studentEmail: string) =>
      grantCourseEnrollment(courseId, { email: studentEmail }),
    onSuccess: async () => {
      setEmail("");
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: teacherKeys.enrollments(courseId),
        }),
        queryClient.invalidateQueries({
          queryKey: teacherKeys.studentsOverview(courseId),
        }),
        queryClient.invalidateQueries({
          queryKey: teacherKeys.accessRequests(courseId),
        }),
      ]);
    },
  });

  const submit = async () => {
    const trimmed = email.trim();
    if (!trimmed) return;
    try {
      await assignMutation.mutateAsync(trimmed);
      onToast(`Assigned ${trimmed} to this course`);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Could not assign student.";
      onToast(message);
    }
  };

  return (
    <section className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4">
      <h2 className="flex items-center gap-2 text-sm font-extrabold text-[var(--nl-primary)]">
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        Assign student
      </h2>
      <p className="mt-1 text-xs text-[var(--nl-text-secondary)]">
        Enter the student&apos;s account email to grant course access. Needed
        for Assigned only courses.
      </p>
      <form
        className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <label className="sr-only" htmlFor="assign-student-email">
          Student email
        </label>
        <input
          id="assign-student-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="student@example.com"
          className="min-h-11 w-full flex-1 rounded-xl border border-[var(--nl-border)] bg-white px-3 text-sm text-[var(--nl-text-main)]"
          data-testid="assign-student-email"
        />
        <button
          type="submit"
          data-testid="assign-student-submit"
          disabled={!email.trim() || assignMutation.isPending}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--nl-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
        >
          {assignMutation.isPending ? "Assigning…" : "Assign"}
        </button>
      </form>
    </section>
  );
}
