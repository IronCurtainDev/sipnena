import { useCallback, useMemo, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { resolveActiveStudentId, useCoursesStore } from "@/data/courses";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { DesktopQuizResultView } from "./desktop-quiz-result-view";
import { MobileQuizResultView } from "./mobile-quiz-result-view";
import { getQuizResultMock } from "./result-mock-data";
import {
  buildQuizResultFromAttempt,
  findLatestQuizAttempt,
  nextLessonAfter,
} from "./quiz-result-from-store";
import type { QuizRouteSearch } from "./quiz-search";
import { QUIZ_RESULT_STRINGS } from "./result-strings";

export function SipNenaQuizResultScreen() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as QuizRouteSearch;
  const { store } = useCoursesStore();
  const [lang, handleLanguageChange] = useSipNenaLanguage();
  const [activeNav, setActiveNav] = useState("courses");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = QUIZ_RESULT_STRINGS[lang];
  const studentId = resolveActiveStudentId(store.activeStudentId);

  const resolved = useMemo(() => {
    const quizId =
      search.quizId ??
      store.quizzes.find((q) => q.status === "published")?.id ??
      "";
    if (!quizId) return null;
    const quiz = store.quizzes.find((q) => q.id === quizId);
    if (!quiz) return null;
    const latest = findLatestQuizAttempt(store, studentId, quizId);
    if (!latest) return { quiz, attempt: null, courseId: "", lessonId: "" };
    return {
      quiz,
      attempt: latest.attempt,
      courseId: search.courseId ?? latest.courseId,
      lessonId: search.lessonId ?? latest.lessonId,
    };
  }, [search.courseId, search.lessonId, search.quizId, store, studentId]);

  const result = useMemo(() => {
    if (resolved?.quiz && resolved.attempt) {
      return buildQuizResultFromAttempt(
        store,
        resolved.quiz,
        resolved.attempt,
        lang,
      );
    }
    return getQuizResultMock(lang, false);
  }, [lang, resolved, store]);

  const courseId = resolved?.courseId || search.courseId || "";
  const lessonId = resolved?.lessonId || search.lessonId || "";
  const quizId = resolved?.quiz?.id || search.quizId;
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
    if (tab === "home") void navigate({ to: "/home" });
    else if (tab === "courses" || tab === "saved")
      void navigate({ to: "/courses" });
    else if (tab === "me" || tab === "profile") void navigate({ to: "/me" });
  };

  const goLesson = (targetLessonId?: string) => {
    if (!courseId) {
      void navigate({ to: "/courses" });
      return;
    }
    void navigate({
      to: "/courses/$courseId/lesson",
      params: { courseId },
      search: targetLessonId ? { lessonId: targetLessonId } : undefined,
    });
  };

  const handleTryAgain = () => {
    void navigate({ to: "/quiz", search: quizSearch });
  };

  const handleNextLesson = () => {
    if (!result.isPassed) {
      showToast(t.nextSectionToast);
      goLesson(lessonId || undefined);
      return;
    }
    const nextId = courseId && lessonId
      ? nextLessonAfter(store, courseId, lessonId)
      : null;
    if (nextId) {
      goLesson(nextId);
      return;
    }
    void navigate({ to: "/course-completed" });
  };

  const handleReviewLesson = (ref: string) => {
    showToast(`${t.reviewLessonToastPrefix} ${ref}`);
    goLesson(lessonId || undefined);
  };

  return (
    <div className="sipnena-onboarding flex min-h-svh flex-col bg-slate-50 font-sans text-slate-900 antialiased">
      <div className="block lg:hidden">
        <MobileQuizResultView
          t={t}
          lang={lang}
          onLanguageChange={handleLanguageChange}
          result={result}
          onTryAgain={handleTryAgain}
          onNextLesson={handleNextLesson}
          onReviewLesson={handleReviewLesson}
          onBack={() => void navigate({ to: "/quiz", search: quizSearch })}
          onNavTab={handleNavTab}
        />
      </div>

      <DesktopQuizResultView
        t={t}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        activeNav={activeNav}
        onNavTab={handleNavTab}
        result={result}
        onTryAgain={handleTryAgain}
        onNextLesson={handleNextLesson}
        onReviewLesson={handleReviewLesson}
        onBackToCourse={() => {
          if (courseId) {
            void navigate({
              to: "/courses/$courseId",
              params: { courseId },
            });
            return;
          }
          void navigate({ to: "/courses" });
        }}
        onToast={showToast}
      />

      {toastMsg && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-[var(--sn-primary)]"
          />
          <span>{toastMsg}</span>
        </aside>
      )}
    </div>
  );
}
