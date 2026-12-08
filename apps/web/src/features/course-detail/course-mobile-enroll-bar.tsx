import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { CourseAccessRequestStatus } from "@/data/courses";
import type { CourseDetailData } from "./mock-data";
import type { CourseDetailStrings } from "./strings.types";
import type { CourseResume } from "./use-course-resume";

interface CourseMobileEnrollBarProps {
  course: CourseDetailData;
  t: CourseDetailStrings;
  hasAccess: boolean;
  studentSignedIn: boolean;
  requestStatus: CourseAccessRequestStatus | null;
  resume: CourseResume | null;
  onRequestAccess: () => void;
  onStartLearning: () => void;
}

export function CourseMobileEnrollBar({
  course,
  t,
  hasAccess,
  studentSignedIn,
  requestStatus,
  resume,
  onRequestAccess,
  onStartLearning,
}: CourseMobileEnrollBarProps) {
  const progressLabel = resume
    ? t.resumeProgressLabel
        .replace("{completed}", String(resume.completed))
        .replace("{total}", String(resume.total))
    : "";
  const hasStarted = Boolean(resume?.started);

  return (
    <div className="fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-20 flex items-center justify-between gap-3 border-t border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 py-3 shadow-lg sm:hidden">
      <div className="min-w-0">
        {hasAccess && resume ? (
          <>
            <div className="text-lg font-bold text-[var(--nl-text-main)]">
              {resume.percent}%
            </div>
            <div className="truncate text-xs font-semibold text-emerald-800">
              {progressLabel}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-[var(--nl-text-main)]">
                {course.priceCurrent}
              </span>
            </div>
            <div className="truncate text-xs font-semibold text-emerald-800">
              {t.accessSubtitleMobile}
            </div>
          </>
        )}
      </div>

      {hasAccess ? (
        <button
          type="button"
          onClick={onStartLearning}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--nl-primary)] px-5 text-base font-bold text-white"
        >
          <span>
            {hasStarted ? t.continueLearningBtn : t.startFirstLessonBtn}
          </span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : !studentSignedIn ? (
        <Link
          to={course.isPublic ? "/signup" : "/login"}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-white"
        >
          {course.isPublic ? "Create Account" : "Student Sign In"}
        </Link>
      ) : requestStatus === "pending" ? (
        <span className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl bg-amber-100 px-4 text-xs font-bold text-amber-900">
          Pending Approval
        </span>
      ) : requestStatus === "rejected" ? (
        <span className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl bg-red-100 px-4 text-xs font-bold text-red-800">
          Rejected
        </span>
      ) : (
        <button
          type="button"
          onClick={onRequestAccess}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white"
        >
          <span>Ask Access</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
