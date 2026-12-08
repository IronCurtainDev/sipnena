import { useState } from "react";
import { Users } from "lucide-react";
import { Link, Navigate } from "@tanstack/react-router";
import { useOptionalRouteParam } from "@/lib/route-params";
import { pickLocalized } from "@/data/courses";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { AssignCourseDialog } from "./assign-course-dialog";
import { CourseBuilderCurriculumLayout } from "./course-builder-curriculum-layout";
import { CourseBuilderTopbar } from "./course-builder-topbar";
import { COURSE_CONTENT_COPY } from "./course-content-strings";
import { CourseInfoPanel } from "./course-info-panel";
import { TEACHER_COURSE_COPY } from "./course-strings";
import { DayPackImportDialog } from "./day-pack-import-dialog";
import { TEACHER_COPY } from "./strings";
import { useCourseBuilder } from "./use-course-builder";

type BuilderTab = "curriculum" | "info";

export function TeacherCourseBuilderScreen() {
  const courseId = useOptionalRouteParam("courseId") ?? "";
  const { toast, showToast } = useToastMessage();
  const copy = TEACHER_COURSE_COPY;
  const content = COURSE_CONTENT_COPY;
  const shared = TEACHER_COPY;
  const builder = useCourseBuilder(courseId, copy, content, showToast);
  const [tab, setTab] = useState<BuilderTab>("curriculum");
  const [assignOpen, setAssignOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [mobileEditorOpen, setMobileEditorOpen] = useState(false);

  if (builder.isLoading) {
    return (
      <NenaLokaPortalShell title={copy.tabCurriculum} roleOverride="teacher">
        <p className="text-sm font-bold text-[var(--nl-text-secondary)]">
          Loading course…
        </p>
      </NenaLokaPortalShell>
    );
  }
  if (!builder.course) return <Navigate to="/teacher/courses" />;
  const course = builder.course;
  const courseTitle = pickLocalized(course.title);
  const editingQuiz = editingQuizId
    ? (builder.quizzes.find((q) => q.id === editingQuizId) ?? null)
    : null;

  return (
    <NenaLokaPortalShell
      title={courseTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <CourseBuilderTopbar
        copy={copy}
        courseId={course.id}
        title={courseTitle}
        status={course.status}
        releaseAt={course.releaseAt}
        saveState={builder.saveState}
        counts={builder.counts}
        onTitleChange={(t) => builder.patchCourse({ title: t })}
        onStatusChange={(status, releaseAt) =>
          builder.patchCourse({ status, releaseAt })
        }
        onOpenAssign={() => setAssignOpen(true)}
        onOpenImportDayPack={() => setImportOpen(true)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nl-border)]">
        <div className="flex gap-2">
          {(
            [
              ["curriculum", copy.tabCurriculum],
              ["info", copy.tabCourseInfo],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setMobileEditorOpen(id === "info");
              }}
              className={`min-h-12 border-b-2 px-3 text-base font-bold ${
                tab === id
                  ? "border-[var(--nl-primary)] text-[var(--nl-primary)]"
                  : "border-transparent text-[var(--nl-text-secondary)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <Link
          to="/teacher/courses/$courseId/students"
          params={{ courseId: course.id }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
        >
          <Users className="h-4 w-4" />
          <span>{"Students"}</span>
        </Link>
      </div>

      {tab === "info" ? (
        <CourseInfoPanel
          copy={copy}
          course={course}
          onSave={builder.patchCourse}
        />
      ) : (
        <CourseBuilderCurriculumLayout
          builder={builder}
          course={course}
          copy={copy}
          content={content}
          shared={shared}
          mobileEditorOpen={mobileEditorOpen}
          onMobileEditorOpen={setMobileEditorOpen}
          editingQuiz={editingQuiz}
          onEditingQuizId={setEditingQuizId}
          showToast={showToast}
        />
      )}

      {assignOpen ? (
        <AssignCourseDialog
          courseId={course.id}
          open={assignOpen}
          onClose={() => setAssignOpen(false)}
          onAssigned={showToast}
        />
      ) : null}

      <DayPackImportDialog
        open={importOpen}
        courses={[course]}
        fixedCourseId={course.id}
        onClose={() => setImportOpen(false)}
        onImported={() => {
          setImportOpen(false);
          showToast("Day pack drafted — review before publishing.");
          void builder.refetchCourse();
        }}
      />
    </NenaLokaPortalShell>
  );
}
