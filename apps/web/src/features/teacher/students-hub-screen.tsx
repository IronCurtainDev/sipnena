import { Link } from "@tanstack/react-router";
import { useQueries, useQuery } from "@tanstack/react-query";
import { Clock, Users } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { listOwnCourses } from "./api-courses";
import {
  listCourseAccessRequests,
  listCourseClasses,
  listCourseEnrollments,
} from "./api-courses-ops";
import { StudentsHubCard } from "./students-hub-card";
import { teacherKeys } from "./teacher-query-keys";
import { useTeacherMe } from "./use-teacher-me";

export function StudentsHubScreen() {
  const me = useTeacherMe();
  const active = Boolean(me.data?.status === "active");

  const coursesQuery = useQuery({
    queryKey: teacherKeys.courses(),
    queryFn: () => listOwnCourses({ limit: 50 }),
    enabled: active,
  });
  const classesQuery = useQuery({
    queryKey: teacherKeys.classes(),
    queryFn: () => listCourseClasses({ limit: 50 }),
    enabled: active,
  });

  const ownedCourses = coursesQuery.data?.data ?? [];
  const accessQueries = useQueries({
    queries: ownedCourses.map((course) => ({
      queryKey: teacherKeys.accessRequests(course.id),
      queryFn: () => listCourseAccessRequests(course.id),
      enabled: active,
    })),
  });
  const enrollmentQueries = useQueries({
    queries: ownedCourses.map((course) => ({
      queryKey: teacherKeys.enrollments(course.id),
      queryFn: () => listCourseEnrollments(course.id),
      enabled: active,
    })),
  });

  const pendingByCourse = new Map<string, number>();
  let pendingTotal = 0;
  ownedCourses.forEach((course, index) => {
    const pending = (accessQueries[index]?.data?.data ?? []).filter(
      (r) => r.status === "pending",
    ).length;
    if (pending > 0) pendingByCourse.set(course.id, pending);
    pendingTotal += pending;
  });

  const approvedByCourse = new Map<string, number>();
  let totalApproved = 0;
  ownedCourses.forEach((course, index) => {
    const count = enrollmentQueries[index]?.data?.data.length ?? 0;
    approvedByCourse.set(course.id, count);
    totalApproved += count;
  });

  const coursesWithPending = ownedCourses.filter(
    (c) => (pendingByCourse.get(c.id) ?? 0) > 0,
  );
  const classCount = classesQuery.data?.data.length ?? 0;

  return (
    <NenaLokaPortalShell title="Students" roleOverride="teacher">
      <section className="space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-cream)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--nl-primary)]">
              Students
            </h1>
            <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
              Choose a course to manage who can learn.
            </p>
            {classCount > 0 ? (
              <p className="mt-1 text-xs font-semibold text-[var(--nl-text-muted)]">
                {classCount} class{classCount === 1 ? "" : "es"} linked to your
                account.
              </p>
            ) : null}
          </div>
          <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3.5 py-2 text-sm font-bold text-[var(--nl-primary)]">
            <Users className="h-4 w-4" />
            {totalApproved} approved seats
          </span>
        </div>
      </section>

      {pendingTotal > 0 ? (
        <section className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <p className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
            <Clock className="h-4 w-4" />
            {pendingTotal} student
            {pendingTotal === 1 ? "" : "s"} waiting for access
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {coursesWithPending.map((course) => (
              <Link
                key={course.id}
                to="/teacher/courses/$courseId/students"
                params={{ courseId: course.id }}
                className="inline-flex min-h-11 items-center rounded-xl border border-amber-300 bg-white px-3.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
              >
                {course.title} ({pendingByCourse.get(course.id)})
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-4 space-y-3">
        <h2 className="text-base font-extrabold text-[var(--nl-primary)]">
          Your courses
        </h2>
        {ownedCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--nl-text-main)]">
              No courses yet
            </p>
            <p className="mt-1 text-xs text-[var(--nl-text-secondary)]">
              Create a course first, then manage student access here.
            </p>
            <Link
              to="/teacher/courses"
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-4 text-xs font-bold text-white"
            >
              Go to My Courses
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {ownedCourses.map((course) => (
              <StudentsHubCard
                key={course.id}
                course={course}
                approvedCount={approvedByCourse.get(course.id) ?? 0}
                pendingCount={pendingByCourse.get(course.id) ?? 0}
              />
            ))}
          </div>
        )}
      </section>
    </NenaLokaPortalShell>
  );
}
