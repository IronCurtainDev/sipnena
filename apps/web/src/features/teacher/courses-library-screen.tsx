import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Course } from "@repo/contracts";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import {
  deleteCourse,
  duplicateCourseApi,
  listOwnCourses,
} from "./api-courses";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";
import { CoursesLibraryList } from "./courses-library-list";
import { CoursesLibraryToolbar } from "./courses-library-toolbar";
import { TEACHER_COURSE_COPY } from "./course-strings";
import { DayPackImportDialog } from "./day-pack-import-dialog";
import { LibraryStatsStrip } from "./library-stats-strip";
import { NewCourseDialog } from "./new-course-dialog";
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
  const [importOpen, setImportOpen] = useState(false);

  const me = useTeacherMe();
  const hasActiveTeacher = Boolean(me.data && me.data.status === "active");
  const coursesQuery = useQuery({
    queryKey: teacherKeys.courses({ search: query, status }),
    queryFn: () => listOwnCourses({ search: query, status, limit: 50 }),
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

  const filters = [
    { id: "all" as const, label: copy.filterAll, count: ownedCourses.length },
    {
      id: "published" as const,
      label: extra.statusPublished,
      count: publishedCount,
    },
    { id: "draft" as const, label: extra.statusDraft, count: draftCount },
    {
      id: "scheduled" as const,
      label: extra.statusScheduled,
      count: scheduledCount,
    },
  ];

  return (
    <NenaLokaPortalShell
      title={copy.libraryTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <CoursesLibraryToolbar
        copy={copy}
        hasActiveTeacher={hasActiveTeacher}
        courseCount={ownedCourses.length}
        filters={filters}
        status={status}
        query={query}
        onStatus={setStatus}
        onQuery={setQuery}
        onImport={() => setImportOpen(true)}
        onNewCourse={() => setDialogOpen(true)}
      />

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

      <CoursesLibraryList
        copy={copy}
        loading={coursesQuery.isLoading}
        errorMessage={
          coursesQuery.isError ? coursesQuery.error.message : undefined
        }
        filtered={filtered}
        emptyKind={status === "all" && !query.trim() ? "none" : "nomatch"}
        onCreate={() => setDialogOpen(true)}
        onClearFilters={() => {
          setStatus("all");
          setQuery("");
        }}
        onDuplicate={(c, medium) =>
          duplicateMutation.mutate({ courseId: c.id, medium })
        }
        onDelete={(c) => {
          if (!window.confirm(copy.deleteConfirm)) return;
          deleteMutation.mutate(c.id);
        }}
      />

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

      <DayPackImportDialog
        open={importOpen}
        courses={ownedCourses}
        onClose={() => setImportOpen(false)}
        onImported={(courseId) => {
          setImportOpen(false);
          showToast("Day pack drafted — review before publishing.");
          void navigate({
            to: "/teacher/courses/$courseId",
            params: { courseId },
          });
        }}
      />
    </NenaLokaPortalShell>
  );
}
