import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Course } from "@repo/contracts";
import { Clock, Plus, Search } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import {
  deleteCourse,
  duplicateCourseApi,
  listOwnCourses,
} from "./api-courses";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";
import { CoursesLibraryEmpty } from "./courses-library-empty";
import { TEACHER_COURSE_COPY } from "./course-strings";
import { LibraryStatsStrip } from "./library-stats-strip";
import { NewCourseDialog } from "./new-course-dialog";
import { TeacherCourseCard } from "./teacher-course-card";
import { teacherKeys } from "./teacher-query-keys";
import { useTeacherMe } from "./use-teacher-me";

type StatusFilter = "all" | Course["status"];

export function TeacherCoursesLibraryScreen() {
  const { toast, showToast } = useToastMessage();
  const navigate = useNavigate();
  const copy = TEACHER_COURSE_COPY;
  const extra = BUILDER_EXTRA_COPY;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  const me = useTeacherMe();
  const hasActiveTeacher = Boolean(me.data && me.data.status === "active");

  const coursesQuery = useQuery({
    queryKey: teacherKeys.courses({ search: query, status }),
    queryFn: () =>
      listOwnCourses({
        search: query,
        status,
        limit: 50,
      }),
    enabled: hasActiveTeacher,
  });

  const ownedCourses = coursesQuery.data?.data ?? [];
  const publishedCount = ownedCourses.filter(
    (c) => c.status === "published",
  ).length;
  const draftCount = ownedCourses.filter((c) => c.status === "draft").length;
  const scheduledCount = ownedCourses.filter(
    (c) => c.status === "scheduled",
  ).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ownedCourses.filter((course) => {
      if (status !== "all" && course.status !== status) return false;
      if (!q) return true;
      return [course.title, course.subject, course.description]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [ownedCourses, query, status]);

  const duplicateMutation = useMutation({
    mutationFn: ({
      courseId,
      medium,
    }: {
      courseId: string;
      medium: Course["medium"];
    }) => duplicateCourseApi(courseId, { medium }),
    onSuccess: (course) => {
      showToast(copy.courseCreatedToast);
      void navigate({
        to: "/teacher/courses/$courseId",
        params: { courseId: course.id },
      });
    },
    onError: (err: Error) => showToast(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (courseId: string) => deleteCourse(courseId),
    onSuccess: () => showToast(copy.courseDeletedToast),
    onError: (err: Error) => showToast(err.message),
  });

  const filters: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: copy.filterAll, count: ownedCourses.length },
    { id: "published", label: extra.statusPublished, count: publishedCount },
    { id: "draft", label: extra.statusDraft, count: draftCount },
    { id: "scheduled", label: extra.statusScheduled, count: scheduledCount },
  ];

  return (
    <NenaLokaPortalShell
      title={copy.libraryTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-cream)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--nl-primary)]">
            {copy.libraryTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)] sm:text-base">
            Create free tuition courses, publish lessons, and approve student
            access per course.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/teacher/students"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-bold text-amber-950 hover:bg-amber-100"
          >
            <Clock className="h-4 w-4 text-amber-700" />
            <span>Students & requests</span>
          </Link>
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            disabled={!hasActiveTeacher}
            data-testid="teacher-new-course"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-extrabold text-white shadow-xs hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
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
            to="/login/teacher"
            className="inline-flex min-h-10 items-center rounded-xl bg-amber-900 px-3.5 text-xs font-bold text-white"
          >
            Teacher Sign In
          </Link>
        </div>
      ) : null}

      <LibraryStatsStrip
        totalCourses={ownedCourses.length}
        publishedCount={publishedCount}
        pendingCount={0}
        totalApprovedAccesses={0}
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatus(item.id)}
              className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                status === item.id
                  ? "bg-[var(--nl-primary)] text-white"
                  : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)] hover:bg-[var(--nl-olive)]"
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-[var(--nl-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="min-h-11 w-full rounded-xl border border-[var(--nl-border)] py-2 pr-3 pl-9 text-sm"
          />
        </div>
      </div>

      {coursesQuery.isLoading ? (
        <p className="text-sm text-[var(--nl-text-secondary)]">
          Loading courses…
        </p>
      ) : coursesQuery.isError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {coursesQuery.error.message}
        </p>
      ) : filtered.length === 0 ? (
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
              copy={copy}
              course={course}
              onDuplicate={(c, medium) =>
                duplicateMutation.mutate({ courseId: c.id, medium })
              }
              onDelete={(c) => {
                if (!window.confirm(copy.deleteConfirm)) return;
                deleteMutation.mutate(c.id);
              }}
            />
          ))}
        </div>
      )}

      <NewCourseDialog
        copy={copy}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={(courseId) => {
          setDialogOpen(false);
          showToast(`${copy.courseCreatedToast} (${courseId})`);
          void navigate({
            to: "/teacher/courses/$courseId",
            params: { courseId },
          });
        }}
      />
    </NenaLokaPortalShell>
  );
}
