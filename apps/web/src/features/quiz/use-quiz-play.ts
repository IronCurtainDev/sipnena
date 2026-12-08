import { useCallback, useMemo, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { buildPlayableQuestionsFromApi } from "./build-playable-questions";
import { parseQuizSearch } from "./quiz-search";
import { QUIZ_STRINGS } from "./strings";
import {
  useStudentQuiz,
  useSubmitQuizAttemptMutation,
} from "@/features/student/use-student-quiz";

const LETTERS = ["A", "B", "C", "D"] as const;

function letterToIndex(letter: string): number {
  const idx = LETTERS.indexOf(letter as (typeof LETTERS)[number]);
  return idx >= 0 ? idx : 0;
}

export function useQuizPlay() {
  const navigate = useNavigate();
  const search = parseQuizSearch(useSearch({ strict: false }));
  const quizQuery = useStudentQuiz(search.quizId);
  const submitAttempt = useSubmitQuizAttemptMutation();
  const [activeNav, setActiveNav] = useState("courses");
  const [isStarted, setIsStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = QUIZ_STRINGS;
  const quiz = quizQuery.data;

  const courseId = search.courseId ?? quiz?.courseId ?? "";
  const lessonId = search.lessonId ?? "";

  const quizQuestions = quiz?.questions;
  const questions = useMemo(() => {
    if (!quizQuestions?.length) return [];
    return buildPlayableQuestionsFromApi(quizQuestions);
  }, [quizQuestions]);

  const question = questions[currentQuestionIndex] ?? questions[0];
  const quizSearch = {
    courseId: courseId || undefined,
    lessonId: lessonId || undefined,
    quizId: search.quizId ?? quiz?.id,
  };
  const lessonPath = courseId
    ? {
        to: "/student/courses/$courseId/lesson" as const,
        params: { courseId },
        search: lessonId ? { lessonId } : undefined,
      }
    : { to: "/student/courses" as const };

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
    showToast(t.toastCheckExplanation);
  };

  const handleNext = () => {
    if (!question || !quiz?.id) return;
    const nextAnswers = { ...answers, [question.id]: selectedOption ?? "" };
    setAnswers(nextAnswers);
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setIsChecked(false);
      return;
    }
    if (!courseId || !lessonId) {
      showToast("Missing course or lesson for this quiz.");
      return;
    }
    const answerIndexes = questions.map((q) =>
      letterToIndex(nextAnswers[q.id] ?? "A"),
    );
    void submitAttempt
      .mutateAsync({
        quizId: quiz.id,
        courseId,
        lessonId,
        answers: answerIndexes,
      })
      .then(() => {
        showToast(t.toastCompleted);
        void navigate({ to: "/student/quiz-result", search: quizSearch });
      })
      .catch(() => {
        showToast("Could not save your quiz attempt.");
      });
  };

  return {
    navigate,
    t,
    activeNav,
    isStarted,
    question,
    selectedOption,
    isChecked,
    toastMsg,
    lessonPath,
    isLoading: quizQuery.isLoading,
    isError: quizQuery.isError,
    isSubmitting: submitAttempt.isPending,
    handleNavTab,
    handleStart,
    handleExitQuestions,
    handleSelectOption,
    handleCheck,
    handleNext,
  };
}
