import { Link } from "@tanstack/react-router";
import { Clock, Users } from "lucide-react";
import {
  enrolledStudentIdsForCourse,
  pickLocalized,
  useCoursesStore,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { StudentsHubCard } from "./students-hub-card";

export function StudentsHubScreen() {
  const lang = "en" as const;
  const { store } = useCoursesStore();
  const ownedCourses = store.courses.filter(
    (c) =>
      Boolean(store.activeTeacherId) && c.teacherId === store.activeTeacherId,
  );
  const ownedIds = new Set(ownedCourses.map((c) => c.id));
  const pendingRequests = (store.accessRequests ?? []).filter(
    (r) => ownedIds.has(r.courseId) && r.status === "pending",
  );
  const pendingByCourse = new Map<string, number>();
  for (const req of pendingRequests) {
    pendingByCourse.set(
      req.courseId,
      (pendingByCourse.get(req.courseId) ?? 0) + 1,
    );
  }
  const coursesWithPending = ownedCourses.filter(
    (c) => (pendingByCourse.get(c.id) ?? 0) > 0,
  );
  const totalApproved = ownedCourses.reduce(
    (sum, c) => sum + enrolledStudentIdsForCourse(store, c.id).length,
    0,
  );

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={() => {}}
      title="Students"
      roleOverride="teacher"
    >
      <section className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--sn-primary)]">
              Students
            </h1>
            <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
              Choose a course to manage who can learn.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3.5 py-2 text-sm font-bold text-[var(--sn-primary)]">
            <Users className="h-4 w-4" />
            {totalApproved} approved seats
          </span>
        </div>
      </section>

      {pendingRequests.length > 0 ? (
        <section className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <p className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
            <Clock className="h-4 w-4" />
            {pendingRequests.length} student
            {pendingRequests.length === 1 ? "" : "s"} waiting for access
          </p>
          <p className="mt-1 text-xs text-amber-900/80">
            Open a course below to approve or reject. Access is managed one
            course at a time.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {coursesWithPending.map((course) => (
              <Link
                key={course.id}
                to="/teacher/courses/$courseId/students"
                params={{ courseId: course.id }}
                className="inline-flex min-h-11 items-center rounded-xl border border-amber-300 bg-white px-3.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
              >
                {pickLocalized(course.title, lang)} (
                {pendingByCourse.get(course.id)})
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-4 space-y-3">
        <h2 className="text-base font-extrabold text-[var(--sn-primary)]">
          Your courses
        </h2>
        {ownedCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--sn-text-main)]">
              No courses yet
            </p>
            <p className="mt-1 text-xs text-[var(--sn-text-secondary)]">
              Create a course first, then manage student access here.
            </p>
            <Link
              to="/teacher/courses"
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white"
            >
              Go to My Courses
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {ownedCourses.map((course) => (
              <StudentsHubCard
                key={course.id}
                lang={lang}
                store={store}
                course={course}
                pendingCount={pendingByCourse.get(course.id) ?? 0}
              />
            ))}
          </div>
        )}
      </section>
    </SipNenaPortalShell>
  );
}
