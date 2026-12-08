import { CourseBreadcrumbBar } from "./course-breadcrumb-bar";
import { CourseInstructorSection } from "./course-instructor-section";
import { CourseOverviewSection } from "./course-overview-section";
import { CoursePurchaseSidebar } from "./course-purchase-sidebar";
import { CourseSyllabusSection } from "./course-syllabus-section";
import type { CourseDetailData, LessonItem } from "./mock-data";
import type { CourseDetailStrings } from "./strings.types";
import type { CourseResume } from "./use-course-resume";
import type { CourseAccessRequestStatus } from "@/data/course-types";

export function CourseDetailBody(props: {
  course: CourseDetailData;
  t: CourseDetailStrings;
  isSaved: boolean;
  isDescExpanded: boolean;
  openModuleIds: string[];
  allExpanded: boolean;
  hasAccess: boolean;
  studentSignedIn: boolean;
  requestStatus: CourseAccessRequestStatus | null;
  resume: CourseResume | null;
  teacherPreview: boolean;
  onBackToCourses: () => void;
  onShare: () => void;
  onToggleSave: () => void;
  onToggleDesc: () => void;
  onToggleModule: (modId: string) => void;
  onExpandCollapseAll: () => void;
  onLessonClick: (lesson: LessonItem) => void;
  onRequestAccess: () => void;
  onWatchPreview: () => void;
  onStartLearning: () => void;
  onContactDesk: () => void;
}) {
  const { course, t } = props;
  return (
    <div className="space-y-4">
      <CourseBreadcrumbBar
        t={t}
        courseTitle={course.title ?? ""}
        subjectLabel={course.subjectGradePill ?? ""}
        isSaved={props.isSaved}
        onBackToCourses={props.onBackToCourses}
        onShare={props.onShare}
        onToggleSave={props.onToggleSave}
      />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(380px,0.95fr)] xl:grid-cols-[minmax(0,1.4fr)_minmax(420px,1fr)]">
        <div className="min-w-0 space-y-4">
          {course.coverImageUrl ? (
            <div className="overflow-hidden rounded-2xl border border-[var(--nl-border)] sm:hidden">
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
            isDescExpanded={props.isDescExpanded}
            onToggleDesc={props.onToggleDesc}
          />
          <CourseSyllabusSection
            modules={course.modules}
            openModuleIds={props.openModuleIds}
            allExpanded={props.allExpanded}
            onToggleModule={props.onToggleModule}
            onExpandCollapseAll={props.onExpandCollapseAll}
            onLessonClick={props.onLessonClick}
            t={t}
          />
          {course.instructor.name ? (
            <CourseInstructorSection instructor={course.instructor} t={t} />
          ) : null}
        </div>
        <CoursePurchaseSidebar
          course={course}
          t={t}
          hasAccess={props.hasAccess}
          studentSignedIn={props.studentSignedIn}
          requestStatus={props.requestStatus}
          resume={props.resume}
          teacherPreview={props.teacherPreview}
          onRequestAccess={props.onRequestAccess}
          onWatchPreview={props.onWatchPreview}
          onStartLearning={props.onStartLearning}
          onContactDesk={props.onContactDesk}
        />
      </div>
    </div>
  );
}
