import type { CourseAccessRequestStatus } from "@/data/courses";
import { MobileBottomNav } from "@/features/home/nav-bars";
import { CourseEnrollModal } from "./course-enroll-modal";
import { CourseMobileEnrollBar } from "./course-mobile-enroll-bar";
import { CoursePreviewModal } from "./course-preview-modal";
import type { CourseDetailData, LessonItem } from "./mock-data";
import type { CourseDetailStrings } from "./strings.types";
import type { CourseResume } from "./use-course-resume";

interface CourseDetailOverlaysProps {
  course: CourseDetailData | null;
  t: CourseDetailStrings;
  previewLesson: LessonItem | null;
  isEnrollModalOpen: boolean;
  isEnrollSuccess: boolean;
  statusToast: string | null;
  onClosePreview: () => void;
  onBeginEnroll: () => void;
  onCloseEnroll: () => void;
  onConfirmJoin: () => void;
  onStartFirstLesson: (courseId: string) => void;
  onGoToCourses: () => void;
}

/** Renders the lesson preview dialog, enrollment flow modal, and transient status toast. */
export function CourseDetailOverlays({
  course,
  t,
  previewLesson,
  isEnrollModalOpen,
  isEnrollSuccess,
  statusToast,
  onClosePreview,
  onBeginEnroll,
  onCloseEnroll,
  onConfirmJoin,
  onStartFirstLesson,
  onGoToCourses,
}: CourseDetailOverlaysProps) {
  return (
    <>
      <CoursePreviewModal
        previewLesson={previewLesson}
        onClose={onClosePreview}
        onEnroll={() => {
          onClosePreview();
          onBeginEnroll();
        }}
        t={t}
      />

      {course ? (
        <CourseEnrollModal
          isOpen={isEnrollModalOpen}
          isSuccess={isEnrollSuccess}
          course={course}
          t={t}
          onClose={onCloseEnroll}
          onConfirmJoin={onConfirmJoin}
          onStartFirstLesson={() => onStartFirstLesson(course.id)}
          onGoToCourses={onGoToCourses}
        />
      ) : null}

      {statusToast ? (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-28 right-4 z-50 flex max-w-sm items-center gap-2 rounded-xl bg-[var(--sn-text-main)] px-4 py-3 text-xs font-semibold text-white shadow-lg sm:bottom-6 sm:right-6"
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-[var(--sn-primary)]"
            aria-hidden="true"
          />
          <span>{statusToast}</span>
        </aside>
      ) : null}
    </>
  );
}

interface StudentChromeProps extends CourseDetailOverlaysProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  hasAccess: boolean;
  studentSignedIn: boolean;
  requestStatus: CourseAccessRequestStatus | null;
  resume: CourseResume | null;
  onRequestAccess: () => void;
  onStartLearning: () => void;
}

export function CourseDetailStudentChrome(props: StudentChromeProps) {
  return (
    <>
      {props.course ? (
        <CourseMobileEnrollBar
          course={props.course}
          t={props.t}
          hasAccess={props.hasAccess}
          studentSignedIn={props.studentSignedIn}
          requestStatus={props.requestStatus}
          resume={props.resume}
          onRequestAccess={props.onRequestAccess}
          onStartLearning={props.onStartLearning}
        />
      ) : null}
      <MobileBottomNav
        activeTab={props.activeTab}
        onTabChange={props.onTabChange}
      />
      <CourseDetailOverlays {...props} />
    </>
  );
}
