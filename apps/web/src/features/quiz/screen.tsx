import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  pickLocalized,
  resolveActiveStudentId,
  studentHasCourseAccess,
  useCoursesStore,
} from "@/data/courses";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import { DesktopQuizView } from "./desktop-quiz-view";
import { MobileQuizView } from "./mobile-quiz-view";
import { QUIZ_STRINGS } from "./strings";
import type { QuizQuestion } from "./types";

const LETTERS = ["A", "B", "C", "D"] as const;

export function SipNenaQuizScreen() {
  const navigate = useNavigate();
  const { store } = useCoursesStore();
  const [lang, handleLanguageChange] = useSipNenaLanguage();
  const [activeNav, setActiveNav] = useState("courses");
  const [isStarted, setIsStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = QUIZ_STRINGS[lang];
  const studentId = resolveActiveStudentId(store.activeStudentId);
  const questions: QuizQuestion[] = useMemo(() => {
    const publishedQuiz = store.quizzes.find(
      (q) =>
        q.status === "published" &&
        q.courseId &&
        studentHasCourseAccess(store, q.courseId, studentId),
    );
    const sourceQuestions = publishedQuiz
      ? publishedQuiz.questionIds
          .map((id) => store.questions.find((q) => q.id === id))
          .filter((q): q is NonNullable<typeof q> => Boolean(q))
      : [];
    return sourceQuestions.map((q, idx) => ({
      id: idx + 1,
      questionNumber: idx + 1,
      totalQuestions: sourceQuestions.length,
      gradeBadge: formatGrade(lang, q.grade),
      subjectBadge: formatSubject(lang, q.subject),
      title: pickLocalized(q.prompt, lang),
      diagramType: "plane_reflection" as const,
      showDiagram: false,
      options: q.options.slice(0, 4).map((opt, oIdx) => ({
        id: LETTERS[oIdx] ?? "A",
        text: pickLocalized(opt, lang),
        isCorrect: oIdx === q.correctIndex,
      })),
      explanation: {
        title: "Explanation",
        body: pickLocalized(q.explanation, lang),
      },
    }));
  }, [lang, store.questions, store.quizzes]);

  const question = questions[currentQuestionIndex] ?? questions[0];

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
    else showToast(tab.toUpperCase());
  };

  const handleSelectOption = (id: string) => {
    if (!isChecked) {
      setSelectedOption(id);
    }
  };

  const handleCheck = () => {
    if (!selectedOption || !question) return;
    setIsChecked(true);
    const correct = question.options.find((o) => o.isCorrect)?.id;
    if (selectedOption === correct) {
      showToast(t.toastCorrect);
    } else {
      showToast(t.toastCheckExplanation);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setIsChecked(false);
    } else {
      showToast(t.toastCompleted);
      void navigate({ to: "/quiz-result" });
    }
  };

  const handleStart = () => {
    setIsStarted(true);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsChecked(false);
  };

  if (!question) {
    return (
      <div className="sipnena-onboarding flex min-h-svh flex-col items-center justify-center bg-[var(--sn-page-bg)] p-6 text-center text-[var(--sn-text-main)]">
        <div className="max-w-md space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs">
          <h1 className="text-xl font-extrabold">{t.quizHeaderTitle}</h1>
          <p className="text-sm text-[var(--sn-text-secondary)]">
            {lang === "si"
              ? "තවමත් ප්‍රශ්නාවලි එක් කර නැත. ගුරුවරයා විසින් සාදන ලද පාඨමාලා බලන්න."
              : lang === "ta"
                ? "வினாடி வினா கேள்விகள் இன்னும் இல்லை. ஆசிரியரின் பாடங்களைப் பாருங்கள்."
                : "No quiz questions yet. Open a published course from your teacher."}
          </p>
          <Link
            to="/courses"
            className="inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-[var(--sn-primary)] px-5 text-sm font-bold text-white"
          >
            {lang === "si"
              ? "පාඨමාලා වෙත යන්න"
              : lang === "ta"
                ? "பாடங்களுக்குச் செல்லவும்"
                : "Browse Courses"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="sipnena-onboarding flex min-h-svh flex-col bg-slate-50 font-sans text-slate-900 antialiased">
      {/* Mobile Screen (< 1024px) */}
      <div className="block lg:hidden">
        <MobileQuizView
          t={t}
          lang={lang}
          onLanguageChange={handleLanguageChange}
          isStarted={isStarted}
          onStart={handleStart}
          onReviewNotes={() => void navigate({ to: "/lesson" })}
          question={question}
          selectedOption={selectedOption}
          onSelectOption={handleSelectOption}
          isChecked={isChecked}
          onCheck={handleCheck}
          onNext={handleNext}
          onBack={() => {
            if (isStarted) setIsStarted(false);
            else void navigate({ to: "/courses" });
          }}
          onNavTab={handleNavTab}
        />
      </div>

      {/* Desktop Screen (>= 1024px) */}
      <DesktopQuizView
        t={t}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        activeNav={activeNav}
        onNavTab={handleNavTab}
        isStarted={isStarted}
        onStart={handleStart}
        onReviewNotes={() => void navigate({ to: "/lesson" })}
        question={question}
        selectedOption={selectedOption}
        onSelectOption={handleSelectOption}
        isChecked={isChecked}
        onCheck={handleCheck}
        onNext={handleNext}
        onBackToCourse={() => void navigate({ to: "/courses" })}
      />

      {/* Floating Status Toast Feedback */}
      {toastMsg && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl animate-in fade-in slide-in-from-bottom-2"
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
