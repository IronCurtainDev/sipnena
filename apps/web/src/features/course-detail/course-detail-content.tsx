import type { CourseAccessRequestStatus } from "@/data/courses";
import { CourseDetailBody } from "./course-detail-body";
import {
  CourseDetailOverlays,
  CourseDetailStudentChrome,
} from "./course-detail-overlays";
import { CourseDetailTopBar } from "./course-detail-top-bar";
import { CourseStateViews } from "./course-state-views";
import type { CourseDetailData, LessonItem } from "./mock-data";
import type { CourseDetailStrings } from "./strings.types";
import type { CourseResume } from "./use-course-resume";

type ModelSlice = {
  loading: boolean;
  missing: boolean;
  openModuleIds: string[];
  allExpanded: boolean;
  setOpenModulesState: (input: { courseId: string; ids: string[] }) => void;
};

export function CourseDetailContent(props: {
  t: CourseDetailStrings;
  course: CourseDetailData | null;
  model: ModelSlice;
  isPreview: boolean;
  hasAccess: boolean;
  studentId: string | null | undefined;
  isSaved: boolean;
  isDescExpanded: boolean;
  resume: CourseResume | null;
  previewLesson: LessonItem | null;
  isEnrollModalOpen: boolean;
  isEnrollSuccess: boolean;
  statusToast: string | null;
  onBack: () => void;
  onProfileClick?: () => void;
  onShare: () => void;
  onToggleSave: () => void;
  onToggleDesc: () => void;
  onLessonClick: (lesson: LessonItem) => void;
  onRequestAccess: () => void;
  onWatchPreview: () => void;
  onStartLearning: () => void;
  onContactDesk: () => void;
  onClosePreview: () => void;
  onBeginEnroll: () => void;
  onCloseEnroll: () => void;
  onConfirmJoin: () => void;
  onStartFirstLesson: (courseId: string) => void;
  onGoToCourses: () => void;
}) {
  const requestStatus = null as CourseAccessRequestStatus | null;
  return (
    <>
      <CourseDetailTopBar
        onProfileClick={props.onProfileClick}
        onBack={props.onBack}
        t={props.t}
      />
      {props.model.loading ? (
        <CourseStateViews
          demoState="loading"
          onRetry={props.onBack}
          t={props.t}
        />
      ) : props.model.missing ? (
        <CourseStateViews
          demoState="empty"
          onRetry={props.onBack}
          t={props.t}
        />
      ) : props.course ? (
        <CourseDetailBody
          course={props.course}
          t={props.t}
          isSaved={props.isSaved}
          isDescExpanded={props.isDescExpanded}
          openModuleIds={props.model.openModuleIds}
          allExpanded={props.model.allExpanded}
          hasAccess={props.hasAccess}
          studentSignedIn={Boolean(props.studentId)}
          requestStatus={requestStatus}
          resume={props.resume}
          teacherPreview={props.isPreview}
          onBackToCourses={props.onBack}
          onShare={props.onShare}
          onToggleSave={props.onToggleSave}
          onToggleDesc={props.onToggleDesc}
          onToggleModule={(modId) =>
            props.model.setOpenModulesState({
              courseId: props.course!.id,
              ids: props.model.openModuleIds.includes(modId)
                ? props.model.openModuleIds.filter((id) => id !== modId)
                : [...props.model.openModuleIds, modId],
            })
          }
          onExpandCollapseAll={() =>
            props.model.setOpenModulesState({
              courseId: props.course!.id,
              ids: props.model.allExpanded
                ? []
                : props.course!.modules.map((m) => m.id),
            })
          }
          onLessonClick={props.onLessonClick}
          onRequestAccess={props.onRequestAccess}
          onWatchPreview={props.onWatchPreview}
          onStartLearning={props.onStartLearning}
          onContactDesk={props.onContactDesk}
        />
      ) : null}
      {!props.isPreview ? (
        <CourseDetailStudentChrome
          course={props.course}
          t={props.t}
          hasAccess={props.hasAccess}
          studentSignedIn={Boolean(props.studentId)}
          requestStatus={requestStatus}
          resume={props.resume}
          onRequestAccess={props.onRequestAccess}
          onStartLearning={props.onStartLearning}
          previewLesson={props.previewLesson}
          isEnrollModalOpen={props.isEnrollModalOpen}
          isEnrollSuccess={props.isEnrollSuccess}
          statusToast={props.statusToast}
          onClosePreview={props.onClosePreview}
          onBeginEnroll={props.onBeginEnroll}
          onCloseEnroll={props.onCloseEnroll}
          onConfirmJoin={props.onConfirmJoin}
          onStartFirstLesson={props.onStartFirstLesson}
          onGoToCourses={props.onGoToCourses}
        />
      ) : (
        <CourseDetailOverlays
          course={props.course}
          t={props.t}
          previewLesson={props.previewLesson}
          isEnrollModalOpen={props.isEnrollModalOpen}
          isEnrollSuccess={props.isEnrollSuccess}
          statusToast={props.statusToast}
          onClosePreview={props.onClosePreview}
          onBeginEnroll={props.onBeginEnroll}
          onCloseEnroll={props.onCloseEnroll}
          onConfirmJoin={props.onConfirmJoin}
          onStartFirstLesson={props.onStartFirstLesson}
          onGoToCourses={props.onGoToCourses}
        />
      )}
    </>
  );
}
