import { useMemo, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useStudentMe } from "@/features/student/use-student-me";
import {
  useStudentCourse,
  useStudentProgress,
} from "@/features/student/use-student-courses";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import { CertificateModal } from "./certificate-modal";
import { DesktopCompletionView } from "./desktop-completion-view";
import { MobileCompletionView } from "./mobile-completion-view";
import { RatingModal } from "./rating-modal";
import { COMPLETION_STRINGS } from "./strings";

function courseIdFromSearch(search: unknown): string | undefined {
  if (!search || typeof search !== "object") return undefined;
  if (!("courseId" in search)) return undefined;
  const value = search.courseId;
  return typeof value === "string" && value ? value : undefined;
}

export function CourseCompletionScreen() {
  const navigate = useNavigate();
  const searchCourseId = courseIdFromSearch(useSearch({ strict: false }));
  const me = useStudentMe();
  const progress = useStudentProgress();
  const inferredCourseId = useMemo(() => {
    if (searchCourseId) return searchCourseId;
    const completed = (progress.data?.data ?? []).filter(
      (row) => row.status === "completed",
    );
    return completed[0]?.courseId;
  }, [progress.data?.data, searchCourseId]);
  const courseQuery = useStudentCourse(inferredCourseId);
  const [activeNav, setActiveNav] = useState("courses");
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = useMemo(() => {
    const base = COMPLETION_STRINGS;
    const profile = me.data;
    const studentName = profile?.name ?? "Student";
    const grade = profile?.grade ?? 8;
    const course = courseQuery.data;
    if (!course) {
      return {
        ...base,
        greetingBilingual: `Great job, ${studentName}!`,
        studentName: `${studentName} (${formatGrade("en", grade)})`,
        courseTitle: base.finishTitle,
      };
    }
    const subjectGrade = `${formatSubject("en", course.subject)} • ${formatGrade("en", course.grade)}`;
    return {
      ...base,
      pillSubjectGrade: subjectGrade,
      greetingBilingual: `Great job, ${studentName}!`,
      courseTitle: course.title,
      studentName: `${studentName} (${formatGrade("en", course.grade)})`,
      certificateSubtitle: course.title,
    };
  }, [courseQuery.data, me.data]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleNavTab = (tab: string) => {
    setActiveNav(tab);
    if (tab === "home") void navigate({ to: "/student" });
    else if (tab === "courses" || tab === "saved")
      void navigate({ to: "/student/courses" });
    else if (tab === "me" || tab === "profile")
      void navigate({ to: "/student/me" });
    else showToast(tab.toUpperCase());
  };

  const handleBack = () => {
    if (inferredCourseId) {
      void navigate({
        to: "/student/courses/$courseId",
        params: { courseId: inferredCourseId },
      });
      return;
    }
    void navigate({ to: "/student/courses" });
  };

  const handleFindNextCourse = () => {
    void navigate({ to: "/student/courses" });
  };

  return (
    <div className="nenaloka-onboarding relative min-h-svh bg-slate-50 text-slate-900 antialiased">
      {toastMsg ? (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-amber-400"
          />
          <span>{toastMsg}</span>
        </div>
      ) : null}

      <div className="block lg:hidden">
        <MobileCompletionView
          strings={t}
          onBack={handleBack}
          onProfileClick={() => handleNavTab("me")}
          onOpenCertificate={() => setIsCertificateOpen(true)}
          onOpenRating={() => setIsRatingOpen(true)}
          onFindNextCourse={handleFindNextCourse}
        />
      </div>

      <div className="hidden lg:block">
        <DesktopCompletionView
          strings={t}
          activeNav={activeNav}
          onNavTab={handleNavTab}
          onBack={handleBack}
          onOpenCertificate={() => setIsCertificateOpen(true)}
          onOpenRating={() => setIsRatingOpen(true)}
          onFindNextCourse={handleFindNextCourse}
        />
      </div>

      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        strings={t}
      />

      <RatingModal
        isOpen={isRatingOpen}
        onClose={() => setIsRatingOpen(false)}
        strings={t}
      />
    </div>
  );
}
