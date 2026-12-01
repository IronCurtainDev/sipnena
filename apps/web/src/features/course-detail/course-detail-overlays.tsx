import type { AppLanguage } from "@/lib/language";
import { CourseEnrollModal } from "./course-enroll-modal";
import { CoursePreviewModal } from "./course-preview-modal";
import type { CourseDetailData, LessonItem } from "./mock-data";
import type { CourseDetailStrings } from "./strings.types";

interface CourseDetailOverlaysProps {
  course: CourseDetailData | null;
  lang: AppLanguage;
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
  lang,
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
          lang={lang}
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
