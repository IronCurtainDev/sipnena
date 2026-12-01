import { useCallback, useMemo, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  recordStudentQuizAttempt,
  resolveActiveStudentId,
  studentHasCourseAccess,
  useCoursesStore,
} from "@/data/courses";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { scorePlayableQuiz } from "@/features/video-lesson/course-lesson-model";
import { buildPlayableQuestions } from "./build-playable-questions";
import type { QuizRouteSearch } from "./quiz-search";
import { QUIZ_STRINGS } from "./strings";

export function useQuizPlay() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as QuizRouteSearch;
  const { store } = useCoursesStore();
  const [lang, handleLanguageChange] = useSipNenaLanguage();
  const [activeNav, setActiveNav] = useState("courses");
  const [isStarted, setIsStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = QUIZ_STRINGS[lang];
  const studentId = resolveActiveStudentId(store.activeStudentId);

  const resolvedQuiz = useMemo(() => {
    if (search.quizId) {
      return store.quizzes.find(
        (q) => q.id === search.quizId && q.status === "published",
      );
    }
    return store.quizzes.find(
      (q) =>
        q.status === "published" &&
        q.courseId &&
        studentHasCourseAccess(store, q.courseId, studentId),
    );
  }, [search.quizId, store, studentId]);

  const courseId = search.courseId ?? resolvedQuiz?.courseId ?? "";
  const lessonId =
    search.lessonId ??
    store.lessons.find((l) => l.quizId === resolvedQuiz?.id)?.id ??
    "";

  const questions = useMemo(() => {
    if (!resolvedQuiz) return [];
    const source = resolvedQuiz.questionIds
      .map((id) => store.questions.find((q) => q.id === id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));
    return buildPlayableQuestions(source, lang);
  }, [lang, resolvedQuiz, store.questions]);

  const question = questions[currentQuestionIndex] ?? questions[0];
  const quizSearch = {
    courseId: courseId || undefined,
    lessonId: lessonId || undefined,
    quizId: resolvedQuiz?.id,
  };
  const lessonPath = courseId
    ? {
        to: "/courses/$courseId/lesson" as const,
        params: { courseId },
        search: lessonId ? { lessonId } : undefined,
      }
    : { to: "/courses" as const };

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

  const handleStart = () => {
    setIsStarted(true);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsChecked(false);
    setAnswers({});
  };

  const handleExitQuestions = () => setIsStarted(false);

  const handleSelectOption = (id: string) => {
    if (!isChecked) setSelectedOption(id);
  };

  const handleCheck = () => {
    if (!selectedOption || !question) return;
    setIsChecked(true);
    const correct = question.options.find((o) => o.isCorrect)?.id;
    showToast(
      selectedOption === correct ? t.toastCorrect : t.toastCheckExplanation,
    );
  };

  const handleNext = () => {
    if (!question) return;
    const nextAnswers = { ...answers, [question.id]: selectedOption ?? "" };
    setAnswers(nextAnswers);
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setIsChecked(false);
      return;
    }
    const scored = scorePlayableQuiz(questions, nextAnswers);
    if (resolvedQuiz && courseId && lessonId && studentId) {
      recordStudentQuizAttempt(studentId, courseId, lessonId, {
        quizId: resolvedQuiz.id,
        score: scored.score,
        total: scored.totalQuestions,
        answers: questions.map((q) =>
          Math.max(0, (nextAnswers[q.id] ?? "A").charCodeAt(0) - 65),
        ),
      });
    }
    showToast(t.toastCompleted);
    void navigate({ to: "/quiz-result", search: quizSearch });
  };

  return {
    navigate,
    lang,
    handleLanguageChange,
    t,
    activeNav,
    isStarted,
    question,
    selectedOption,
    isChecked,
    toastMsg,
    lessonPath,
    handleNavTab,
    handleStart,
    handleExitQuestions,
    handleSelectOption,
    handleCheck,
    handleNext,
  };
}
