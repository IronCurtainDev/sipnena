import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  getStudentCourseRequestStatus,
  resolveActiveStudentId,
  studentCanAccessCourse,
  useCoursesStore,
} from "@/data/courses";
import { MobileBottomNav, TabletRail } from "@/features/home/nav-bars";
import { DesktopSidebar } from "@/features/home/nav-sidebar";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { useOptionalRouteParam } from "@/lib/route-params";
import { buildCourseDetailFromStore } from "./course-detail-adapter";
import { CourseBreadcrumbBar } from "./course-breadcrumb-bar";
import { CourseDetailOverlays } from "./course-detail-overlays";
import { CourseDetailTopBar } from "./course-detail-top-bar";
import { CourseInstructorSection } from "./course-instructor-section";
import { CourseMobileEnrollBar } from "./course-mobile-enroll-bar";
import { CourseOverviewSection } from "./course-overview-section";
import { CoursePurchaseSidebar } from "./course-purchase-sidebar";
import { CourseStateViews } from "./course-state-views";
import { CourseSyllabusSection } from "./course-syllabus-section";
import { type LessonItem } from "./mock-data";
import { COURSE_DETAIL_STRINGS } from "./strings";
import { useCourseEnroll } from "./use-course-enroll";
import { useCourseResume } from "./use-course-resume";

export function SipNenaCourseDetailScreen(props?: {
  courseIdOverride?: string;
  includeDrafts?: boolean;
  teacherPreview?: boolean;
}) {
  const navigate = useNavigate();
  const routeCourseId = useOptionalRouteParam("courseId");
  const { store } = useCoursesStore();
  const [lang, handleLanguageChange] = useSipNenaLanguage();
  const [activeTab, setActiveTab] = useState("courses");
  const [isSaved, setIsSaved] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [openModulesState, setOpenModulesState] = useState<{
    courseId: string;
    ids: string[];
  } | null>(null);
  const [previewLesson, setPreviewLesson] = useState<LessonItem | null>(null);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isEnrollSuccess, setIsEnrollSuccess] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const t = COURSE_DETAIL_STRINGS[lang];
  const targetCourseId = props?.courseIdOverride ?? routeCourseId;
  const studentId = resolveActiveStudentId(store.activeStudentId);
  const builtCourse = useMemo(
    () =>
      buildCourseDetailFromStore(store, targetCourseId, lang, {
        includeDrafts: props?.teacherPreview ? props.includeDrafts : false,
      }),
    [store, targetCourseId, lang, props?.includeDrafts, props?.teacherPreview],
  );
  const course =
    builtCourse &&
    builtCourse.isPublic === false &&
    !props?.teacherPreview &&
    !studentCanAccessCourse(store, builtCourse.id, studentId)
      ? null
      : builtCourse;
  const hasAccess =
    Boolean(props?.teacherPreview) ||
    (course !== null && studentCanAccessCourse(store, course.id, studentId));
  const requestStatus =
    course !== null && studentId
      ? getStudentCourseRequestStatus(store, course.id, studentId)
      : null;

  const openModuleIds =
    course && openModulesState?.courseId === course.id
      ? openModulesState.ids
      : course?.modules[0]
        ? [course.modules[0].id]
        : [];

  const allExpanded = course
    ? openModuleIds.length >= course.modules.length && course.modules.length > 0
    : false;

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
    const timer = setTimeout(() => setStatusToast(null), 3200);
    return () => clearTimeout(timer);
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === "home") void navigate({ to: "/home" });
    else if (tab === "courses") void navigate({ to: "/courses" });
    else if (tab === "saved") void navigate({ to: "/saved" });
    else if (tab === "me" || tab === "profile") void navigate({ to: "/me" });
    else showToast(tab.toUpperCase());
  };

  const handleBackToCourses = () => {
    void navigate({ to: "/courses" });
  };

  const { beginEnroll, confirmEnroll, handleRequestAccess } = useCourseEnroll(
    course?.id,
    showToast,
    setIsEnrollModalOpen,
    setIsEnrollSuccess,
  );
  const { resume, startLearning } = useCourseResume(course, store, studentId);

  return (
    <div className="sipnena-onboarding flex min-h-svh flex-col bg-[var(--sn-page-bg)] text-[var(--sn-text-main)] antialiased sm:flex-row">
      <DesktopSidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        lang={lang}
      />
      <TabletRail
        activeTab={activeTab}
        onTabChange={handleTabChange}
        lang={lang}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-36 sm:pb-6">
        <CourseDetailTopBar
          lang={lang}
          onLanguageChange={handleLanguageChange}
          onProfileClick={() => void navigate({ to: "/me" })}
          onBack={handleBackToCourses}
          t={t}
        />

        <main className="w-full flex-1 space-y-4 px-4 py-4 sm:px-6 sm:py-5 xl:px-8">
          {!course ? (
            <CourseStateViews
              demoState="empty"
              onRetry={handleBackToCourses}
              t={t}
            />
          ) : (
            <div className="space-y-4">
              <CourseBreadcrumbBar
                t={t}
                courseTitle={course.title ?? ""}
                subjectLabel={course.subjectGradePill ?? ""}
                isSaved={isSaved}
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
              />

              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(380px,0.95fr)] xl:grid-cols-[minmax(0,1.4fr)_minmax(420px,1fr)]">
                <div className="min-w-0 space-y-4">
                  {course.coverImageUrl ? (
                    <div className="overflow-hidden rounded-2xl border border-[var(--sn-border)] sm:hidden">
                      <img
                        src={course.coverImageUrl}
                        alt=""
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                  ) : null}

                  <CourseOverviewSection
                    course={course}
                    t={t}
                    isDescExpanded={isDescExpanded}
                    onToggleDesc={() => setIsDescExpanded((prev) => !prev)}
                  />

                  <CourseSyllabusSection
                    modules={course.modules}
                    openModuleIds={openModuleIds}
                    allExpanded={allExpanded}
                    onToggleModule={(modId) =>
                      setOpenModulesState({
                        courseId: course.id,
                        ids: openModuleIds.includes(modId)
                          ? openModuleIds.filter((id) => id !== modId)
                          : [...openModuleIds, modId],
                      })
                    }
                    onExpandCollapseAll={() =>
                      setOpenModulesState({
                        courseId: course.id,
                        ids: allExpanded ? [] : course.modules.map((m) => m.id),
                      })
                    }
                    onLessonClick={(lesson: LessonItem) => {
                      if (!hasAccess) {
                        showToast(
                          "Teacher permission is required to open lessons in this course.",
                        );
                        return;
                      }
                      void navigate({
                        to: "/courses/$courseId/lesson",
                        params: { courseId: course.id },
                        search: { lessonId: lesson.id },
                      });
                    }}
                    t={t}
                  />

                  {course.instructor.name ? (
                    <CourseInstructorSection
                      instructor={course.instructor}
                      t={t}
                    />
                  ) : null}
                </div>

                <CoursePurchaseSidebar
                  course={course}
                  lang={lang}
                  t={t}
                  hasAccess={hasAccess}
                  studentSignedIn={Boolean(studentId)}
                  requestStatus={requestStatus}
                  resume={resume}
                  onRequestAccess={handleRequestAccess}
                  onWatchPreview={() =>
                    void navigate({
                      to: "/courses/$courseId/lesson",
                      params: { courseId: course.id },
                    })
                  }
                  onStartLearning={startLearning}
                  onContactDesk={() => showToast(t.contactDeskMsg)}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {course ? (
        <CourseMobileEnrollBar
          course={course}
          t={t}
          hasAccess={hasAccess}
          studentSignedIn={Boolean(studentId)}
          requestStatus={requestStatus}
          resume={resume}
          onRequestAccess={handleRequestAccess}
          onStartLearning={startLearning}
        />
      ) : null}

      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        lang={lang}
      />

      <CourseDetailOverlays
        course={course}
        lang={lang}
        t={t}
        previewLesson={previewLesson}
        isEnrollModalOpen={isEnrollModalOpen}
        isEnrollSuccess={isEnrollSuccess}
        statusToast={statusToast}
        onClosePreview={() => setPreviewLesson(null)}
        onBeginEnroll={beginEnroll}
        onCloseEnroll={() => {
          setIsEnrollModalOpen(false);
          setIsEnrollSuccess(false);
        }}
        onConfirmJoin={confirmEnroll}
        onStartFirstLesson={(courseId) => {
          setIsEnrollModalOpen(false);
          setIsEnrollSuccess(false);
          void navigate({
            to: "/courses/$courseId/lesson",
            params: { courseId },
          });
        }}
        onGoToCourses={() => {
          setIsEnrollModalOpen(false);
          setIsEnrollSuccess(false);
          void navigate({ to: "/courses" });
        }}
      />
    </div>
  );
}
