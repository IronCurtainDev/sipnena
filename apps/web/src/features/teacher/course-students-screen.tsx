import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  pickLocalized,
  studentHasCourseAccess,
  useCoursesStore,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { useOptionalRouteParam } from "@/lib/route-params";
import { AccessRequestsPanel } from "./access-requests-panel";
import { CourseAnnounceForm } from "./course-announce-form";
import { CourseDeadlinesPanel } from "./course-deadlines-panel";
import { CourseStudentsMissing } from "./course-students-missing";
import { StudentDetailDrawer } from "./student-detail-drawer";
import {
  StudentDirectorySection,
  type StudentAccessFilter,
} from "./student-directory-section";
import { StudentHeatmap } from "./student-heatmap";
import { StudentsHeader } from "./students-header";

export function CourseStudentsScreen() {
  const courseId = useOptionalRouteParam("courseId");
  const navigate = useNavigate();
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const [accessFilter, setAccessFilter] = useState<StudentAccessFilter>("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [mediumFilter, setMediumFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null,
  );

  const ownedCourses = store.courses.filter(
    (c) =>
      Boolean(store.activeTeacherId) && c.teacherId === store.activeTeacherId,
  );
  const scopedCourse = ownedCourses.find((c) => c.id === courseId) ?? null;

  if (!courseId || !scopedCourse) {
    return <CourseStudentsMissing toast={toast} />;
  }

  const pendingRequests = (store.accessRequests ?? []).filter(
    (r) => r.courseId === scopedCourse.id && r.status === "pending",
  );
  const pendingByStudent = new Map<string, Set<string>>();
  for (const req of store.accessRequests ?? []) {
    if (req.courseId !== scopedCourse.id || req.status !== "pending") continue;
    const set = pendingByStudent.get(req.studentId) ?? new Set<string>();
    set.add(req.courseId);
    pendingByStudent.set(req.studentId, set);
  }
  const pendingStudentIds = new Set(pendingRequests.map((r) => r.studentId));

  const visibleStudents = store.students.filter((stu) => {
    if (gradeFilter !== "all" && String(stu.grade) !== gradeFilter)
      return false;
    if (mediumFilter !== "all" && stu.medium !== mediumFilter) return false;
    const q = query.trim().toLowerCase();
    if (
      q &&
      !stu.name.toLowerCase().includes(q) &&
      !stu.email.toLowerCase().includes(q)
    ) {
      return false;
    }
    const hasAccess = studentHasCourseAccess(store, scopedCourse.id, stu.id);
    if (accessFilter === "permitted" && !hasAccess) return false;
    if (accessFilter === "locked" && hasAccess) return false;
    if (accessFilter === "pending" && !pendingStudentIds.has(stu.id))
      return false;
    return true;
  });

  const units = store.units
    .filter((u) => u.courseId === scopedCourse.id)
    .sort((a, b) => a.order - b.order);
  const heatmapStudents = visibleStudents.filter((s) =>
    studentHasCourseAccess(store, scopedCourse.id, s.id),
  );
  const selectedStudent =
    store.students.find((s) => s.id === selectedStudentId) ?? null;

  return (
    <SipNenaPortalShell
      title={pickLocalized(scopedCourse.title)}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <StudentsHeader
        store={store}
        scopedCourse={scopedCourse}
        pendingCount={pendingRequests.length}
      />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="text-xs font-bold text-[var(--sn-text-secondary)]">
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
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-bold text-[var(--sn-primary)]"
        >
          {ownedCourses.map((course) => (
            <option key={course.id} value={course.id}>
              {pickLocalized(course.title)}
            </option>
          ))}
        </select>
        <Link
          to="/teacher/students"
          className="inline-flex min-h-11 items-center rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3.5 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
        >
          All courses
        </Link>
      </div>

      <div className="mt-4 space-y-4">
        <CourseDeadlinesPanel
          store={store}
          course={scopedCourse}
          onSelectStudent={setSelectedStudentId}
          onToast={showToast}
        />
        <CourseAnnounceForm courseId={scopedCourse.id} onToast={showToast} />
        <AccessRequestsPanel
          requests={store.accessRequests ?? []}
          ownedCourses={[scopedCourse]}
          students={store.students}
          onToast={showToast}
        />
        <StudentDirectorySection
          store={store}
          students={visibleStudents}
          totalStudentCount={store.students.length}
          ownedCourses={[scopedCourse]}
          scopedCourse={scopedCourse}
          accessFilter={accessFilter}
          onAccessFilterChange={setAccessFilter}
          gradeFilter={gradeFilter}
          onGradeFilterChange={setGradeFilter}
          mediumFilter={mediumFilter}
          onMediumFilterChange={setMediumFilter}
          query={query}
          onQueryChange={setQuery}
          pendingByStudent={pendingByStudent}
          onSelectStudent={setSelectedStudentId}
          onToast={showToast}
        />
        <StudentHeatmap
          store={store}
          students={heatmapStudents}
          units={units}
          onSelectStudent={setSelectedStudentId}
        />
      </div>

      <StudentDetailDrawer
        student={selectedStudent}
        store={store}
        onClose={() => setSelectedStudentId(null)}
      />
    </SipNenaPortalShell>
  );
}
