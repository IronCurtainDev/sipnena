import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { TabletRail } from "@/features/home/nav-bars";
import { DesktopSidebar } from "@/features/home/nav-sidebar";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { useOptionalRouteParam } from "@/lib/route-params";
import { CourseDetailBody } from "./course-detail-body";
import { CourseDetailStudentChrome } from "./course-detail-overlays";
import { CourseDetailTopBar } from "./course-detail-top-bar";
import { CourseStateViews } from "./course-state-views";
import { type LessonItem } from "./mock-data";
import { COURSE_DETAIL_STRINGS } from "./strings";
import { useCourseDetailModel } from "./use-course-detail-model";
import { useCourseEnroll } from "./use-course-enroll";
import { useCourseResume } from "./use-course-resume";

export function SipNenaCourseDetailScreen(props?: {
  courseIdOverride?: string;
  includeDrafts?: boolean;
  teacherPreview?: boolean;
  onPreviewLesson?: (lessonId?: string) => void;
}) {
  const navigate = useNavigate();
  const routeCourseId = useOptionalRouteParam("courseId");
  const [activeTab, setActiveTab] = useState("courses");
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

  const handleTabChange = (tab: string) => {
    if (isPreview) return;
    setActiveTab(tab);
    if (tab === "home") void navigate({ to: "/student" });
    else if (tab === "courses") void navigate({ to: "/student/courses" });
    else if (tab === "saved") void navigate({ to: "/student/saved" });
    else if (tab === "me" || tab === "profile")
      void navigate({ to: "/student/me" });
    else showToast(tab.toUpperCase());
  };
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

  return (
    <div className="sipnena-onboarding flex min-h-svh flex-col bg-[var(--sn-page-bg)] text-[var(--sn-text-main)] antialiased sm:flex-row">
      {!isPreview ? (
        <>
          <DesktopSidebar activeTab={activeTab} onTabChange={handleTabChange} />
          <TabletRail activeTab={activeTab} onTabChange={handleTabChange} />
        </>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col pb-36 sm:pb-6">
        <CourseDetailTopBar
          onProfileClick={
            isPreview ? undefined : () => void navigate({ to: "/student/me" })
          }
          onBack={handleBackToCourses}
          t={t}
        />
        <main className="w-full flex-1 space-y-4 px-4 py-4 sm:px-6 sm:py-5 xl:px-8">
          {model.loading ? (
            <CourseStateViews
              demoState="loading"
              onRetry={handleBackToCourses}
              t={t}
            />
          ) : model.missing ? (
            <CourseStateViews
              demoState="empty"
              onRetry={handleBackToCourses}
              t={t}
            />
          ) : course ? (
            <CourseDetailBody
              course={course}
              t={t}
              isSaved={isSaved}
              isDescExpanded={isDescExpanded}
              openModuleIds={model.openModuleIds}
              allExpanded={model.allExpanded}
              hasAccess={hasAccess}
              studentSignedIn={Boolean(studentId)}
              requestStatus={null}
              resume={resume}
              teacherPreview={isPreview}
              onBackToCourses={handleBackToCourses}
              onShare={() => showToast(t.parentShareMsg)}
              onToggleSave={() => {
                setIsSaved((prev) => {
                  const next = !prev;
                  showToast(
                    `${next ? t.savedCourseMsg : t.removedCourseMsg} ${course.title ?? ""}`,
                  );
                  return next;
                });
              }}
              onToggleDesc={() => setIsDescExpanded((prev) => !prev)}
              onToggleModule={(modId) =>
                model.setOpenModulesState({
                  courseId: course.id,
                  ids: model.openModuleIds.includes(modId)
                    ? model.openModuleIds.filter((id) => id !== modId)
                    : [...model.openModuleIds, modId],
                })
              }
              onExpandCollapseAll={() =>
                model.setOpenModulesState({
                  courseId: course.id,
                  ids: model.allExpanded ? [] : course.modules.map((m) => m.id),
                })
              }
              onLessonClick={(lesson) => openLesson(lesson.id)}
              onRequestAccess={handleRequestAccess}
              onWatchPreview={() => openLesson()}
              onStartLearning={() =>
                isPreview ? openLesson() : startLearning()
              }
              onContactDesk={() => showToast(t.contactDeskMsg)}
            />
          ) : null}
        </main>
      </div>
      {!isPreview ? (
        <CourseDetailStudentChrome
          course={course}
          t={t}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          hasAccess={hasAccess}
          studentSignedIn={Boolean(studentId)}
          requestStatus={null}
          resume={resume}
          onRequestAccess={handleRequestAccess}
          onStartLearning={startLearning}
          previewLesson={previewLesson}
          isEnrollModalOpen={isEnrollModalOpen}
          isEnrollSuccess={isEnrollSuccess}
          statusToast={statusToast}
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
      ) : null}
    </div>
  );
}
