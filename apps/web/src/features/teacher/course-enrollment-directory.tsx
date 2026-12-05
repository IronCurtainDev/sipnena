import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import type { Course, CourseEnrollment } from "@repo/contracts";
import { revokeCourseEnrollment } from "./api-courses-ops";
import { teacherKeys } from "./teacher-query-keys";

interface CourseEnrollmentDirectoryProps {
  course: Course;
  enrollments: CourseEnrollment[];
  pendingStudentIds: Set<string>;
  query: string;
  onQueryChange: (q: string) => void;
  onToast: (msg: string) => void;
}

export function CourseEnrollmentDirectory({
  course,
  enrollments,
  pendingStudentIds,
  query,
  onQueryChange,
  onToast,
}: CourseEnrollmentDirectoryProps) {
  const queryClient = useQueryClient();
  const revokeMutation = useMutation({
    mutationFn: (enrollmentId: string) =>
      revokeCourseEnrollment(course.id, enrollmentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: teacherKeys.enrollments(course.id),
      });
    },
  });

  const q = query.trim().toLowerCase();
  const visible = enrollments.filter((row) =>
    q ? row.studentUserId.toLowerCase().includes(q) : true,
  );

  return (
    <section className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--sn-primary)]">
            <Users className="h-4 w-4" />
            Enrolled students ({visible.length})
          </h2>
          <p className="text-xs text-[var(--sn-text-muted)]">
            Showing learners with access to {course.title}.
          </p>
        </div>
        <label className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--sn-text-muted)]" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by student ID"
            className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] bg-white py-2 pr-3 pl-9 text-sm font-semibold"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-muted)]">
          No enrolled students match this filter.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[28rem] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--sn-border)] text-xs font-bold text-[var(--sn-text-muted)]">
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Enrolled</th>
                <th className="py-2">Access</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => {
                const isPending = pendingStudentIds.has(row.studentUserId);
                return (
                  <tr
                    key={row.id}
                    className="border-b border-[var(--sn-border)]/60"
                  >
                    <td className="py-3 pr-4 font-bold text-[var(--sn-primary)]">
                      {row.studentUserId}
                      {isPending ? (
                        <span className="mt-0.5 block text-xs font-bold text-amber-800">
                          Pending request
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[var(--sn-text-muted)]">
                      {new Date(row.enrolledAt).toLocaleDateString("en-LK")}
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        disabled={revokeMutation.isPending}
                        onClick={() => {
                          void revokeMutation
                            .mutateAsync(row.id)
                            .then(() => {
                              onToast(
                                `Revoked access for ${row.studentUserId}`,
                              );
                            })
                            .catch(() => {
                              onToast("Could not revoke access.");
                            });
                        }}
                        className="inline-flex min-h-10 items-center rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700"
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
