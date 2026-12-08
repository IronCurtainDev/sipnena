import { useMemo, useState } from "react";
import { useMutation, useQueries, useQuery } from "@tanstack/react-query";
import { FileCheck2 } from "lucide-react";
import type { Course, CourseAssignmentSubmission } from "@repo/contracts";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { listOwnCourses } from "./api-courses";
import {
  gradeCourseSubmission,
  listCourseSubmissions,
} from "./api-courses-learning";
import { ASSIGN_COPY } from "./assignment-copy";
import { AssignmentGradeFilters } from "./assignment-grade-filters";
import { AssignmentSubmissionApiCard } from "./assignment-submission-api-card";
import { teacherKeys } from "./teacher-query-keys";
import { useTeacherMe } from "./use-teacher-me";

type Row = CourseAssignmentSubmission & { course: Course };

export function TeacherAssignmentsScreen() {
  const { toast, showToast } = useToastMessage();
  const t = ASSIGN_COPY;
  const me = useTeacherMe();
  const active = Boolean(me.data?.status === "active");
  const [gradeFilter, setGradeFilter] = useState<Course["grade"] | "all">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "graded"
  >("pending");

  const coursesQuery = useQuery({
    queryKey: teacherKeys.courses(),
    queryFn: () => listOwnCourses({ limit: 50 }),
    enabled: active,
  });
  const courses = coursesQuery.data?.data ?? [];

  const submissionQueries = useQueries({
    queries: courses.map((course) => ({
      queryKey: teacherKeys.submissions(course.id),
      queryFn: () => listCourseSubmissions(course.id, { limit: 100 }),
      enabled: active,
    })),
  });

  const rows = useMemo(() => {
    const merged: Row[] = [];
    courses.forEach((course, index) => {
      for (const sub of submissionQueries[index]?.data?.data ?? []) {
        merged.push({ ...sub, course });
      }
    });
    return merged.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [courses, submissionQueries]);

  const visible = rows.filter((sub) => {
    if (gradeFilter !== "all" && sub.course.grade !== gradeFilter) return false;
    if (statusFilter === "pending") return !sub.gradedAt;
    if (statusFilter === "graded") return Boolean(sub.gradedAt);
    return true;
  });

  const pendingCount = rows.filter((s) => !s.gradedAt).length;

  const gradeMutation = useMutation({
    mutationFn: ({
      courseId,
      submissionId,
      score,
      teacherComment,
    }: {
      courseId: string;
      submissionId: string;
      score: number;
      teacherComment: string;
    }) =>
      gradeCourseSubmission(courseId, submissionId, {
        score,
        teacherComment,
      }),
  });

  return (
    <NenaLokaPortalShell
      title={t.title}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-cream)] p-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--nl-primary)]">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
            {t.subtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 py-2 text-sm font-bold text-[var(--nl-primary)]">
          <FileCheck2 className="h-4 w-4" />
          {rows.length} {t.submissionsLabel}
        </span>
      </section>

      <AssignmentGradeFilters
        gradeFilter={gradeFilter}
        allGradesLabel={t.allGrades}
        onChange={setGradeFilter}
      />

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["pending", `${t.tabMarking} (${pendingCount})`],
            ["graded", "Graded"],
            ["all", "All"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setStatusFilter(id)}
            className={`min-h-11 rounded-xl px-4 text-sm font-bold ${
              statusFilter === id
                ? "bg-[var(--nl-primary)] text-white"
                : "border border-[var(--nl-border)] bg-[var(--nl-surface)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center text-base text-[var(--nl-text-muted)]">
          {t.empty}
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((sub) => (
            <AssignmentSubmissionApiCard
              key={sub.id}
              sub={sub}
              course={sub.course}
              t={t}
              onGrade={async (submissionId, score, teacherComment) => {
                await gradeMutation.mutateAsync({
                  courseId: sub.courseId,
                  submissionId,
                  score,
                  teacherComment,
                });
              }}
              onSaved={() => showToast(t.savedToast)}
            />
          ))}
        </div>
      )}
    </NenaLokaPortalShell>
  );
}
