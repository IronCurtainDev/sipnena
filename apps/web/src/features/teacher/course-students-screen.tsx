import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { useOptionalRouteParam } from "@/lib/route-params";
import {
  listCourseAccessRequests,
  listCourseEnrollments,
} from "./api-courses-ops";
import { getCourse, listOwnCourses } from "./api-courses";
import { AccessRequestsPanel } from "./access-requests-panel";
import { AssignStudentPanel } from "./assign-student-panel";
import { CourseAnnounceForm } from "./course-announce-form";
import { CourseEnrollmentDirectory } from "./course-enrollment-directory";
import { CourseStudentsMissing } from "./course-students-missing";
import { StudentsHeader } from "./students-header";
import { teacherKeys } from "./teacher-query-keys";
import { useTeacherMe } from "./use-teacher-me";

export function CourseStudentsScreen() {
  const courseId = useOptionalRouteParam("courseId");
  const navigate = useNavigate();
  const { toast, showToast } = useToastMessage();
  const [query, setQuery] = useState("");
  const me = useTeacherMe();
  const active = Boolean(me.data?.status === "active");
  const teacherReady = !me.isPending;

  const coursesQuery = useQuery({
    queryKey: teacherKeys.courses(),
    queryFn: () => listOwnCourses({ limit: 50 }),
    enabled: active,
  });
  const ownedCourses = coursesQuery.data?.data ?? [];
  const scopedCourse = ownedCourses.find((c) => c.id === courseId) ?? null;

  const detailQuery = useQuery({
    queryKey: teacherKeys.course(courseId ?? ""),
    queryFn: () => getCourse(courseId!),
    enabled: active && Boolean(courseId),
  });

  const enrollmentsQuery = useQuery({
    queryKey: teacherKeys.enrollments(courseId ?? ""),
    queryFn: () => listCourseEnrollments(courseId!),
    enabled: active && Boolean(courseId),
  });

  const accessQuery = useQuery({
    queryKey: teacherKeys.accessRequests(courseId ?? ""),
    queryFn: () => listCourseAccessRequests(courseId!),
    enabled: active && Boolean(courseId),
  });

  const pendingRequests = useMemo(
    () => (accessQuery.data?.data ?? []).filter((r) => r.status === "pending"),
    [accessQuery.data?.data],
  );
  const pendingStudentIds = useMemo(
    () => new Set(pendingRequests.map((r) => r.studentUserId)),
    [pendingRequests],
  );

  if (!courseId) {
    return <CourseStudentsMissing toast={toast} />;
  }

  if (!teacherReady || (active && coursesQuery.isPending)) {
    return (
      <NenaLokaPortalShell title="Students" roleOverride="teacher">
        <p className="text-sm font-bold text-[var(--nl-text-secondary)]">
          Loading…
        </p>
      </NenaLokaPortalShell>
    );
  }

  if (!active || !scopedCourse) {
    return <CourseStudentsMissing toast={toast} />;
  }

  const enrollments = enrollmentsQuery.data?.data ?? [];
  const lessonCount = detailQuery.data?.lessons.length ?? 0;

  return (
    <NenaLokaPortalShell
      title={scopedCourse.title}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <StudentsHeader
        scopedCourse={scopedCourse}
        pendingCount={pendingRequests.length}
        approvedCount={enrollments.length}
        lessonCount={lessonCount}
      />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="text-xs font-bold text-[var(--nl-text-secondary)]">
          Switch course
        </label>
        <select
          value={scopedCourse.id}
          onChange={(e) => {
            void navigate({
              to: "/teacher/courses/$courseId/students",
              params: { courseId: e.target.value },
            });
          }}
          className="min-h-11 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-sm font-bold text-[var(--nl-primary)]"
        >
          {ownedCourses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
        <Link
          to="/teacher/students"
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3.5 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
        >
          All courses
        </Link>
      </div>

      <div className="mt-4 space-y-4">
        <AssignStudentPanel courseId={scopedCourse.id} onToast={showToast} />
        <CourseAnnounceForm courseId={scopedCourse.id} onToast={showToast} />
        <AccessRequestsPanel
          requests={accessQuery.data?.data ?? []}
          ownedCourses={[scopedCourse]}
          onToast={showToast}
        />
        <CourseEnrollmentDirectory
          course={scopedCourse}
          enrollments={enrollments}
          pendingStudentIds={pendingStudentIds}
          lessonCount={lessonCount}
          query={query}
          onQueryChange={setQuery}
          onToast={showToast}
        />
      </div>
    </NenaLokaPortalShell>
  );
}
