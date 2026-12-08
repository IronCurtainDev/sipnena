import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import type { Course, CourseEnrollment } from "@repo/contracts";
import { getCourseStudentsOverview } from "./api-courses-learning";
import { revokeCourseEnrollment } from "./api-courses-ops";
import {
  CohortSummaryStrip,
  CourseStudentTableRow,
} from "./course-student-row";
import { teacherKeys } from "./teacher-query-keys";
import { TeacherStudentDossierDrawer } from "./teacher-student-dossier-drawer";

interface CourseEnrollmentDirectoryProps {
  course: Course;
  enrollments: CourseEnrollment[];
  pendingStudentIds: Set<string>;
  lessonCount: number;
  query: string;
  onQueryChange: (q: string) => void;
  onToast: (msg: string) => void;
}

type RosterFilter = "all" | "attention" | "pending-grading" | "completed";

export function CourseEnrollmentDirectory({
  course,
  pendingStudentIds,
  query,
  onQueryChange,
  onToast,
}: CourseEnrollmentDirectoryProps) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<RosterFilter>("all");
  const [inspectedStudentId, setInspectedStudentId] = useState<string | null>(
    null,
  );

  const overviewQuery = useQuery({
    queryKey: teacherKeys.studentsOverview(course.id),
    queryFn: () => getCourseStudentsOverview(course.id),
  });

  const revokeMutation = useMutation({
    mutationFn: (enrollmentId: string) =>
      revokeCourseEnrollment(course.id, enrollmentId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: teacherKeys.enrollments(course.id),
        }),
        queryClient.invalidateQueries({
          queryKey: teacherKeys.studentsOverview(course.id),
        }),
      ]);
    },
  });

  const cohort = overviewQuery.data?.cohort;
  const students = overviewQuery.data?.students ?? [];
  const q = query.trim().toLowerCase();

  const visible = students.filter((row) => {
    if (
      q &&
      !row.studentName.toLowerCase().includes(q) &&
      !row.studentEmail.toLowerCase().includes(q) &&
      !row.studentUserId.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (filter === "attention") {
      return (
        row.overdueCount > 0 ||
        (row.averageQuizPercent !== null && row.averageQuizPercent < 50) ||
        row.completedLessons === 0
      );
    }
    if (filter === "pending-grading") {
      return row.assignmentsSubmitted > row.assignmentsGraded;
    }
    if (filter === "completed") return row.completionPercent >= 100;
    return true;
  });

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 sm:p-5">
      {cohort ? <CohortSummaryStrip cohort={cohort} /> : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[var(--nl-primary)]">
            <Users className="h-4 w-4" aria-hidden="true" />
            Student tracking ({visible.length})
          </h2>
          <p className="text-xs text-[var(--nl-text-muted)]">
            Inspect any learner for watch time, quiz answers, assignments,
            doubts, and full activity trace.
          </p>
        </div>
        <label className="relative min-w-[14rem] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nl-text-muted)]" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by name or email"
            className="min-h-11 w-full rounded-xl border border-[var(--nl-border)] bg-white py-2 pl-9 pr-3 text-sm font-semibold"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", `All (${students.length})`],
            ["attention", "Needs attention"],
            ["pending-grading", "Needs grading"],
            ["completed", "Completed"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`min-h-9 rounded-full px-3 text-xs font-bold transition ${
              filter === id
                ? "bg-[var(--nl-primary)] text-white"
                : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-secondary)] hover:bg-[var(--nl-cream)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {overviewQuery.isPending ? (
        <p className="py-6 text-center text-sm text-[var(--nl-text-secondary)]">
          Loading student progress…
        </p>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--nl-border)] p-6 text-center">
          <p className="text-sm font-semibold text-[var(--nl-text-muted)]">
            {students.length === 0
              ? "No students assigned yet."
              : "No enrolled students match this filter."}
          </p>
          {students.length === 0 ? (
            <a
              href="#assign-student"
              className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)]"
            >
              Assign a student
            </a>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--nl-border)] text-xs font-bold text-[var(--nl-text-muted)]">
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 pr-4">Course progress</th>
                <th className="py-2.5 pr-4">Study time</th>
                <th className="py-2.5 pr-4">Quizzes</th>
                <th className="py-2.5 pr-4">Assignments</th>
                <th className="py-2.5 pr-4">Last active</th>
                <th className="py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <CourseStudentTableRow
                  key={row.enrollmentId}
                  row={row}
                  isPending={pendingStudentIds.has(row.studentUserId)}
                  revoking={revokeMutation.isPending}
                  onInspect={() => setInspectedStudentId(row.studentUserId)}
                  onRevoke={() => {
                    void revokeMutation
                      .mutateAsync(row.enrollmentId)
                      .then(() =>
                        onToast(`Revoked access for ${row.studentName}`),
                      )
                      .catch(() => onToast("Could not revoke access."));
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <TeacherStudentDossierDrawer
        courseId={course.id}
        studentUserId={inspectedStudentId}
        onClose={() => setInspectedStudentId(null)}
        onToast={onToast}
      />
    </section>
  );
}
