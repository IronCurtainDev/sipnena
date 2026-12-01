import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Clock, Plus, Search } from "lucide-react";
import {
  duplicateCourse,
  enrolledStudentIdsForCourse,
  pickLocalized,
  updateCourseStore,
  useCoursesStore,
  type Course,
  type Medium,
  type PublishStatus,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";
import { CoursesLibraryEmpty } from "./courses-library-empty";
import { TEACHER_COURSE_COPY } from "./course-strings";
import { LibraryStatsStrip } from "./library-stats-strip";
import { NewCourseDialog } from "./new-course-dialog";
import { TeacherCourseCard } from "./teacher-course-card";

type StatusFilter = "all" | PublishStatus;

export function TeacherCoursesLibraryScreen() {
  const lang = "en" as const;
  const setLang = () => {};
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const navigate = useNavigate();
  const copy = TEACHER_COURSE_COPY[lang];
  const extra = BUILDER_EXTRA_COPY[lang];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  const activeTeacherId = store.activeTeacherId;
  const hasActiveTeacher = Boolean(
    activeTeacherId &&
    store.teachers.some(
      (t) => t.id === activeTeacherId && t.status === "active",
    ),
  );
  const ownedCourses = store.courses.filter(
    (course) =>
      Boolean(activeTeacherId) && course.teacherId === activeTeacherId,
  );
  const ownedCourseIds = new Set(ownedCourses.map((c) => c.id));
  const pendingRequests = (store.accessRequests ?? []).filter(
    (r) => ownedCourseIds.has(r.courseId) && r.status === "pending",
  );
  const totalApprovedAccesses = ownedCourses.reduce(
    (sum, course) => sum + enrolledStudentIdsForCourse(store, course.id).length,
    0,
  );
  const publishedCount = ownedCourses.filter(
    (c) => c.status === "published",
  ).length;
  const draftCount = ownedCourses.filter((c) => c.status === "draft").length;
  const scheduledCount = ownedCourses.filter(
    (c) => c.status === "scheduled",
  ).length;

  const filtered = ownedCourses.filter((course) => {
    if (status !== "all" && course.status !== status) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      course.title.en,
      course.title.si,
      course.title.ta,
      course.subject,
      course.description.en,
      course.description.si,
      course.description.ta,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  const handleDuplicate = (course: Course, targetMedium: Medium) => {
    const newId = duplicateCourse(course.id, targetMedium);
    if (!newId) return;
    showToast(copy.courseCreatedToast);
    void navigate({
      to: "/teacher/courses/$courseId",
      params: { courseId: newId },
    });
  };

  const handleDelete = (course: Course) => {
    if (!window.confirm(copy.deleteConfirm)) return;
    updateCourseStore((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== course.id),
      units: prev.units.filter((u) => u.courseId !== course.id),
      lessons: prev.lessons.filter((l) => l.courseId !== course.id),
    }));
    showToast(copy.courseDeletedToast);
  };

  const filters: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: copy.filterAll, count: ownedCourses.length },
    { id: "published", label: extra.statusPublished, count: publishedCount },
    { id: "draft", label: extra.statusDraft, count: draftCount },
    { id: "scheduled", label: extra.statusScheduled, count: scheduledCount },
  ];

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.libraryTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--sn-primary)]">
            {copy.libraryTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)] sm:text-base">
            Create free tuition courses, publish lessons, and approve student
            access per course.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {pendingRequests.length > 0 ? (
            <Link
              to="/teacher/students"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-bold text-amber-950 hover:bg-amber-100"
            >
              <Clock className="h-4 w-4 text-amber-700" />
              <span>{pendingRequests.length} pending requests</span>
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            disabled={!hasActiveTeacher}
            data-testid="teacher-new-course"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary)] px-5 text-sm font-extrabold text-white shadow-xs hover:bg-[var(--sn-primary-hover)] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{copy.newCourseBtn}</span>
          </button>
        </div>
      </section>

      {!hasActiveTeacher ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950"
          data-testid="teacher-no-account-banner"
        >
          <span>
            Sign in with your teacher account to create courses and approve
            student access.
          </span>
          <Link
            to="/login"
            className="inline-flex min-h-10 items-center rounded-xl bg-amber-900 px-3.5 text-xs font-bold text-white"
          >
            Teacher Sign In
          </Link>
        </div>
      ) : null}

      <LibraryStatsStrip
        totalCourses={ownedCourses.length}
        publishedCount={publishedCount}
        pendingCount={pendingRequests.length}
        totalApprovedAccesses={totalApprovedAccesses}
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatus(item.id)}
              className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                status === item.id
                  ? "bg-[var(--sn-primary)] text-white"
                  : "border border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-[var(--sn-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] py-2 pr-3 pl-9 text-sm"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <CoursesLibraryEmpty
          copy={copy}
          kind={status === "all" && !query.trim() ? "none" : "nomatch"}
          onCreate={() => setDialogOpen(true)}
          onClearFilters={() => {
            setStatus("all");
            setQuery("");
          }}
        />
      ) : (
        <div
          className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3"
          data-testid="teacher-course-list"
        >
          {filtered.map((course) => (
            <TeacherCourseCard
              key={course.id}
              lang={lang}
              copy={copy}
              course={course}
              pendingCount={
                pendingRequests.filter((r) => r.courseId === course.id).length
              }
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <NewCourseDialog
        lang={lang}
        copy={copy}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={(courseId) => {
          setDialogOpen(false);
          showToast(
            `${copy.courseCreatedToast} (${pickLocalized({ en: courseId }, lang)})`,
          );
          void navigate({
            to: "/teacher/courses/$courseId",
            params: { courseId },
          });
        }}
      />
    </SipNenaPortalShell>
  );
}
