import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { useOptionalRouteParam } from "@/lib/route-params";
import { CourseDetailContent } from "./course-detail-content";
import { type LessonItem } from "./mock-data";
import { COURSE_DETAIL_STRINGS } from "./strings";
import { useCourseDetailModel } from "./use-course-detail-model";
import { useCourseEnroll } from "./use-course-enroll";
import { useCourseResume } from "./use-course-resume";

export function NenaLokaCourseDetailScreen(props?: {
  courseIdOverride?: string;
  includeDrafts?: boolean;
  teacherPreview?: boolean;
  onPreviewLesson?: (lessonId?: string) => void;
}) {
  const navigate = useNavigate();
  const routeCourseId = useOptionalRouteParam("courseId");
  const [isSaved, setIsSaved] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [previewLesson, setPreviewLesson] = useState<LessonItem | null>(null);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isEnrollSuccess, setIsEnrollSuccess] = useState(false);
  const { toast: statusToast, showToast } = useToastMessage();
  const t = COURSE_DETAIL_STRINGS;
  const targetCourseId = props?.courseIdOverride ?? routeCourseId;
  const model = useCourseDetailModel({
    targetCourseId,
    teacherPreview: props?.teacherPreview,
    includeDrafts: props?.includeDrafts,
  });
  const { course, isPreview, hasAccess, studentId } = model;
  const { beginEnroll, confirmEnroll, handleRequestAccess } = useCourseEnroll(
    course?.id,
    showToast,
    setIsEnrollModalOpen,
    setIsEnrollSuccess,
  );
  const { resume, startLearning } = useCourseResume(isPreview ? null : course);

  const handleBackToCourses = () => {
    if (isPreview && props?.courseIdOverride) {
      void navigate({
        to: "/teacher/courses/$courseId",
        params: { courseId: props.courseIdOverride },
      });
      return;
    }
    void navigate({ to: "/student/courses" });
  };
  const openLesson = (lessonId?: string) => {
    if (!course) return;
    if (isPreview) {
      props?.onPreviewLesson?.(lessonId);
      return;
    }
    if (!hasAccess) {
      showToast(
        "Teacher permission is required to open lessons in this course.",
      );
      return;
    }
    void navigate({
      to: "/student/courses/$courseId/lesson",
      params: { courseId: course.id },
      search: lessonId ? { lessonId } : undefined,
    });
  };
  const closeEnroll = () => {
    setIsEnrollModalOpen(false);
    setIsEnrollSuccess(false);
  };

  const content = (
    <CourseDetailContent
      t={t}
      course={course}
      model={model}
      isPreview={isPreview}
      hasAccess={hasAccess}
      studentId={studentId}
      isSaved={isSaved}
      isDescExpanded={isDescExpanded}
      resume={resume}
      previewLesson={previewLesson}
      isEnrollModalOpen={isEnrollModalOpen}
      isEnrollSuccess={isEnrollSuccess}
      statusToast={statusToast}
      onBack={handleBackToCourses}
      onProfileClick={
        isPreview ? undefined : () => void navigate({ to: "/student/me" })
      }
      onShare={() => showToast(t.parentShareMsg)}
      onToggleSave={() => {
        setIsSaved((prev) => {
          const next = !prev;
          showToast(
            `${next ? t.savedCourseMsg : t.removedCourseMsg} ${course?.title ?? ""}`,
          );
          return next;
        });
      }}
      onToggleDesc={() => setIsDescExpanded((prev) => !prev)}
      onLessonClick={(lesson) => openLesson(lesson.id)}
      onRequestAccess={handleRequestAccess}
      onWatchPreview={() => openLesson()}
      onStartLearning={() => (isPreview ? openLesson() : startLearning())}
      onContactDesk={() => showToast(t.contactDeskMsg)}
      onClosePreview={() => setPreviewLesson(null)}
      onBeginEnroll={beginEnroll}
      onCloseEnroll={closeEnroll}
      onConfirmJoin={confirmEnroll}
      onStartFirstLesson={(courseId) => {
        closeEnroll();
        void navigate({
          to: "/student/courses/$courseId/lesson",
          params: { courseId },
        });
      }}
      onGoToCourses={() => {
        closeEnroll();
        void navigate({ to: "/student/courses" });
      }}
    />
  );

  if (isPreview) {
    return (
      <div className="nenaloka-onboarding flex min-h-svh flex-col bg-[var(--nl-page-bg)] text-[var(--nl-text-main)] antialiased">
        <main className="w-full flex-1 space-y-4 px-4 py-4 sm:px-6 sm:py-5 xl:px-8">
          {content}
        </main>
      </div>
    );
  }

  return (
    <NenaLokaPortalShell
      title={course?.title ?? "Course"}
      roleOverride="student"
      toastMessage={statusToast}
    >
      {content}
    </NenaLokaPortalShell>
  );
}
