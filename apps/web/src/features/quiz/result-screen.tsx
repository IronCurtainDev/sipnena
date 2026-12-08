import { useCallback, useMemo, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  useStudentCourse,
  useStudentProgress,
} from "@/features/student/use-student-courses";
import { useStudentQuiz } from "@/features/student/use-student-quiz";
import { DesktopQuizResultView } from "./desktop-quiz-result-view";
import { MobileQuizResultView } from "./mobile-quiz-result-view";
import {
  buildQuizResultFromStoredAttempt,
  findLatestQuizAttemptInProgress,
  nextLessonAfterInCourse,
} from "./quiz-result-from-progress";
import { parseQuizSearch } from "./quiz-search";
import { QUIZ_RESULT_STRINGS } from "./result-strings";

export function NenaLokaQuizResultScreen() {
  const navigate = useNavigate();
  const search = parseQuizSearch(useSearch({ strict: false }));
  const progress = useStudentProgress();
  const quizQuery = useStudentQuiz(search.quizId);
  const courseQuery = useStudentCourse(search.courseId);
  const [activeNav, setActiveNav] = useState("courses");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = QUIZ_RESULT_STRINGS;

  const resolved = useMemo(() => {
    const quizId = search.quizId ?? "";
    if (!quizId) return null;
    const latest = findLatestQuizAttemptInProgress(
      progress.data?.data ?? [],
      quizId,
    );
    if (!latest) return null;
    return {
      attempt: latest.attempt,
      courseId: search.courseId ?? latest.courseId,
      lessonId: search.lessonId ?? latest.lessonId,
    };
  }, [progress.data?.data, search.courseId, search.lessonId, search.quizId]);

  const result = useMemo(() => {
    if (!resolved) return null;
    const title = quizQuery.data?.title ?? "Quiz";
    const passMark = quizQuery.data?.passMark ?? 0;
    return buildQuizResultFromStoredAttempt(resolved.attempt, title, passMark);
  }, [quizQuery.data?.passMark, quizQuery.data?.title, resolved]);

  const courseId = resolved?.courseId || search.courseId || "";
  const lessonId = resolved?.lessonId || search.lessonId || "";
  const quizId = search.quizId ?? quizQuery.data?.id;
  const quizSearch = {
    courseId: courseId || undefined,
    lessonId: lessonId || undefined,
    quizId,
  };

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    const timer = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleNavTab = (tab: string) => {
    setActiveNav(tab);
    if (tab === "home") void navigate({ to: "/student" });
    else if (tab === "courses" || tab === "saved")
      void navigate({ to: "/student/courses" });
    else if (tab === "me" || tab === "profile")
      void navigate({ to: "/student/me" });
  };

  const goLesson = (targetLessonId?: string) => {
    if (!courseId) {
      void navigate({ to: "/student/courses" });
      return;
    }
    void navigate({
      to: "/student/courses/$courseId/lesson",
      params: { courseId },
      search: targetLessonId ? { lessonId: targetLessonId } : undefined,
    });
  };

  const handleTryAgain = () => {
    void navigate({ to: "/student/quiz", search: quizSearch });
  };

  if (!result) {
    const message =
      progress.isLoading || quizQuery.isLoading
        ? "Loading results…"
        : "Complete a quiz to see your results here.";
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <p className="text-sm text-slate-600">{message}</p>
        <button
          type="button"
          onClick={() => void navigate({ to: "/student/courses" })}
          className="mt-4 rounded-xl bg-[var(--nl-primary)] px-4 py-2 text-sm font-bold text-white"
        >
          Back to courses
        </button>
      </div>
    );
  }

  const handleNextLesson = () => {
    if (!result.isPassed) {
      showToast(t.nextSectionToast);
      goLesson(lessonId || undefined);
      return;
    }
    const nextId = nextLessonAfterInCourse(courseQuery.data, lessonId);
    if (nextId) {
      goLesson(nextId);
      return;
    }
    void navigate({
      to: "/student/course-completed",
      search: courseId ? { courseId } : undefined,
    });
  };

  const handleReviewLesson = (ref: string) => {
    showToast(`${t.reviewLessonToastPrefix} ${ref}`);
    goLesson(lessonId || undefined);
  };

  return (
    <div className="nenaloka-onboarding flex min-h-svh flex-col bg-slate-50 font-sans text-slate-900 antialiased">
      <div className="block lg:hidden">
        <MobileQuizResultView
          t={t}
          result={result}
          onTryAgain={handleTryAgain}
          onNextLesson={handleNextLesson}
          onReviewLesson={handleReviewLesson}
          onBack={() =>
            void navigate({ to: "/student/quiz", search: quizSearch })
          }
          onNavTab={handleNavTab}
        />
      </div>

      <DesktopQuizResultView
        t={t}
        activeNav={activeNav}
        onNavTab={handleNavTab}
        result={result}
        onTryAgain={handleTryAgain}
        onNextLesson={handleNextLesson}
        onReviewLesson={handleReviewLesson}
        onBackToCourse={() => {
          if (courseId) {
            void navigate({
              to: "/student/courses/$courseId",
              params: { courseId },
            });
            return;
          }
          void navigate({ to: "/student/courses" });
        }}
        onToast={showToast}
      />

      {toastMsg ? (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-[var(--nl-primary)]"
          />
          <span>{toastMsg}</span>
        </aside>
      ) : null}
    </div>
  );
}
