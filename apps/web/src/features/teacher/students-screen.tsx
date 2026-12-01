import { useState } from "react";
import {
  enrolledStudentIdsForCourse,
  studentHasCourseAccess,
  useCoursesStore,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { useOptionalRouteParam } from "@/lib/route-params";
import { AccessRequestsPanel } from "./access-requests-panel";
import { StudentDetailDrawer } from "./student-detail-drawer";
import {
  StudentDirectorySection,
  type StudentAccessFilter,
} from "./student-directory-section";
import { StudentHeatmap } from "./student-heatmap";
import { StudentsHeader } from "./students-header";

export function TeacherStudentsScreen() {
  const routeCourseId = useOptionalRouteParam("courseId");
  const lang = "en" as const;
  const setLang = () => {};
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const ownedCourses = store.courses.filter(
    (c) =>
      Boolean(store.activeTeacherId) && c.teacherId === store.activeTeacherId,
  );
  const [courseFilter, setCourseFilter] = useState(routeCourseId ?? "all");
  const [accessFilter, setAccessFilter] = useState<StudentAccessFilter>("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [mediumFilter, setMediumFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null,
  );

  const requestedCourseId = routeCourseId ?? courseFilter;
  const scopedCourse =
    requestedCourseId && requestedCourseId !== "all"
      ? (ownedCourses.find((c) => c.id === requestedCourseId) ?? null)
      : null;
  const activeCourseId = scopedCourse ? scopedCourse.id : "all";
  const panelCourses = scopedCourse ? [scopedCourse] : ownedCourses;

  const ownedIds = new Set(ownedCourses.map((c) => c.id));
  const pendingRequests = (store.accessRequests ?? []).filter((r) =>
    scopedCourse
      ? r.courseId === scopedCourse.id && r.status === "pending"
      : ownedIds.has(r.courseId) && r.status === "pending",
  );
  const pendingByStudent = new Map<string, Set<string>>();
  for (const req of store.accessRequests ?? []) {
    if (!ownedIds.has(req.courseId) || req.status !== "pending") continue;
    const set = pendingByStudent.get(req.studentId) ?? new Set<string>();
    set.add(req.courseId);
    pendingByStudent.set(req.studentId, set);
  }

  const totalApprovedSeats = ownedCourses.reduce(
    (sum, c) => sum + enrolledStudentIdsForCourse(store, c.id).length,
    0,
  );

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
    const targetCourses = scopedCourse ? [scopedCourse] : ownedCourses;
    const hasAnyAccess = targetCourses.some((c) =>
      studentHasCourseAccess(store, c.id, stu.id),
    );
    const hasPending = (pendingByStudent.get(stu.id)?.size ?? 0) > 0;
    if (accessFilter === "permitted" && !hasAnyAccess) return false;
    if (accessFilter === "locked" && hasAnyAccess) return false;
    if (accessFilter === "pending" && !hasPending) return false;
    return true;
  });

  const heatmapCourseId = scopedCourse?.id ?? "";
  const units = heatmapCourseId
    ? store.units
        .filter((u) => u.courseId === heatmapCourseId)
        .sort((a, b) => a.order - b.order)
    : [];
  const heatmapStudents = heatmapCourseId
    ? visibleStudents.filter((s) =>
        studentHasCourseAccess(store, heatmapCourseId, s.id),
      )
    : [];
  const selectedStudent =
    store.students.find((s) => s.id === selectedStudentId) ?? null;

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title="Students & Course Access"
      roleOverride="teacher"
      toastMessage={toast}
    >
      <StudentsHeader
        lang={lang}
        store={store}
        scopedCourse={scopedCourse}
        ownedCourses={ownedCourses}
        studentCount={store.students.length}
        pendingCount={pendingRequests.length}
        totalApprovedSeats={totalApprovedSeats}
        routeCourseId={routeCourseId}
      />

      <AccessRequestsPanel
        lang={lang}
        requests={store.accessRequests ?? []}
        ownedCourses={panelCourses}
        students={store.students}
        onSelectCourse={routeCourseId ? undefined : setCourseFilter}
        onToast={showToast}
      />

      <StudentDirectorySection
        lang={lang}
        store={store}
        students={visibleStudents}
        totalStudentCount={store.students.length}
        ownedCourses={ownedCourses}
        scopedCourse={scopedCourse}
        activeCourseId={activeCourseId}
        routeCourseId={routeCourseId}
        courseFilter={courseFilter}
        onCourseFilterChange={setCourseFilter}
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

      {scopedCourse ? (
        <StudentHeatmap
          lang={lang}
          store={store}
          students={heatmapStudents}
          units={units}
          onSelectStudent={setSelectedStudentId}
        />
      ) : null}

      <StudentDetailDrawer
        lang={lang}
        student={selectedStudent}
        store={store}
        onClose={() => setSelectedStudentId(null)}
      />
    </SipNenaPortalShell>
  );
}
