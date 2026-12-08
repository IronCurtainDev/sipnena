import { useState } from "react";
import { ArrowLeft, ArrowRight, ClipboardCheck, Clock } from "lucide-react";
import type { StudentQuizAttemptResult } from "@repo/contracts";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import {
  useStudentQuiz,
  useSubmitQuizAttemptMutation,
} from "@/features/student/use-student-quiz";
import { ApiQuizResultView } from "./api-quiz-result-view";

interface ApiInlineQuizPlayerProps {
  courseId: string;
  lessonId: string;
  quizId: string;
  fallbackTitle: string;
  pastAttempts?: Array<{ score: number; total: number; at: string }>;
  onNextLesson: () => void;
  onToast: (msg: string) => void;
}

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;

export function ApiInlineQuizPlayer({
  courseId,
  lessonId,
  quizId,
  fallbackTitle,
  pastAttempts = [],
  onNextLesson,
  onToast,
}: ApiInlineQuizPlayerProps) {
  const quizQuery = useStudentQuiz(quizId);
  const submitAttempt = useSubmitQuizAttemptMutation();
  const [step, setStep] = useState<"intro" | "questions" | "result">("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<StudentQuizAttemptResult | null>(null);

  if (quizQuery.isPending) {
    return (
      <div className="space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6">
        <div className="h-4 w-32 animate-pulse rounded-lg bg-[var(--nl-olive)]" />
        <div className="h-7 w-2/3 animate-pulse rounded-lg bg-[var(--nl-olive)]" />
        <div className="h-12 w-40 animate-pulse rounded-xl bg-[var(--nl-olive)]" />
      </div>
    );
  }

  if (quizQuery.isError || !quizQuery.data) {
    return (
      <div className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-sm text-[var(--nl-text-secondary)]">
        <p className="font-bold text-[var(--nl-text-main)]">{fallbackTitle}</p>
        <p className="mt-1">
          Enroll in this course to take the checkpoint quiz and track your
          scores.
        </p>
      </div>
    );
  }

  const quiz = quizQuery.data;
  const questions = quiz.questions;
  const current = questions[index];
  const best = pastAttempts.reduce<{ score: number; total: number } | null>(
    (acc, item) => (!acc || item.score > acc.score ? item : acc),
    null,
  );

  const handleReset = () => {
    setAnswers({});
    setIndex(0);
    setResult(null);
    setStep("questions");
  };

  const handleSubmit = async () => {
    const payload = questions.map((_, idx) => answers[idx] ?? 0);
    try {
      const scored = await submitAttempt.mutateAsync({
        quizId: quiz.id,
        courseId,
        lessonId,
        answers: payload,
      });
      setResult(scored);
      setStep("result");
      onToast(
        scored.isPassed
          ? `Quiz passed · ${scored.score}/${scored.total}`
          : `Quiz saved · ${scored.score}/${scored.total}`,
      );
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : "Could not submit quiz attempt.",
      );
    }
  };

  if (step === "intro") {
    return (
      <section className="space-y-5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--nl-primary)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--nl-olive)] px-3 py-1">
            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {questions.length} questions
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--nl-border)] px-3 py-1 text-[var(--nl-text-secondary)]">
            Pass mark {quiz.passMark}%
          </span>
          {quiz.timeLimitMin ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--nl-border)] px-3 py-1 text-[var(--nl-text-secondary)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {quiz.timeLimitMin} min
            </span>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-[var(--nl-text-main)] sm:text-2xl">
            {quiz.title}
          </h2>
          <p className="text-sm text-[var(--nl-text-secondary)]">
            Every attempt is saved with question-by-question feedback so you,
            your teachers, and parents can track progress.
          </p>
        </div>
        {best ? (
          <div className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-4 py-3 text-sm">
            <span className="font-bold text-[var(--nl-primary)]">
              Best score: {best.score}/{best.total}
            </span>
            <span className="ml-2 text-[var(--nl-text-secondary)]">
              · {pastAttempts.length} attempt
              {pastAttempts.length === 1 ? "" : "s"} recorded
            </span>
          </div>
        ) : null}
        <button
          type="button"
          disabled={questions.length === 0}
          onClick={handleReset}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[var(--nl-primary)] px-7 text-sm font-bold text-[var(--nl-cream)] transition hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
        >
          <span>{pastAttempts.length > 0 ? "Retake quiz" : "Start quiz"}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    );
  }

  if (step === "result" && result) {
    return (
      <ApiQuizResultView
        title={quiz.title}
        result={result}
        onRetry={handleReset}
        onNextLesson={onNextLesson}
      />
    );
  }

  if (!current) return null;
  const chosen = answers[index];
  const progressPct = Math.round(((index + 1) / questions.length) * 100);
  const isLast = index + 1 === questions.length;

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 text-xs font-bold text-[var(--nl-text-secondary)]">
        <button
          type="button"
          onClick={() => (index > 0 ? setIndex(index - 1) : setStep("intro"))}
          className="inline-flex min-h-10 items-center gap-1.5 hover:text-[var(--nl-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {index > 0 ? "Previous" : "Quiz info"}
        </button>
        <span className="tabular-nums text-[var(--nl-primary)]">
          Question {index + 1} of {questions.length}
        </span>
      </div>
      <ProgressBar
        value={progressPct}
        label={`Question ${index + 1} of ${questions.length}`}
        heightClassName="h-2"
      />
      <h3 className="pt-1 text-lg font-bold leading-snug text-[var(--nl-text-main)]">
        {current.prompt}
      </h3>
      <div className="space-y-2.5">
        {current.options.map((opt, optIdx) => {
          const selected = chosen === optIdx;
          return (
            <button
              key={`${current.id}-${optIdx}`}
              type="button"
              onClick={() =>
                setAnswers((prev) => ({ ...prev, [index]: optIdx }))
              }
              className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                selected
                  ? "border-[var(--nl-primary)] bg-[var(--nl-olive)] text-[var(--nl-primary)]"
                  : "border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  selected
                    ? "bg-[var(--nl-primary)] text-white"
                    : "bg-[var(--nl-cream)] text-[var(--nl-text-secondary)]"
                }`}
              >
                {LETTERS[optIdx] ?? optIdx + 1}
              </span>
              <span className="min-w-0 flex-1">{opt}</span>
            </button>
          );
        })}
      </div>
      <div className="flex justify-end pt-2">
        <button
          type="button"
          disabled={chosen === undefined || submitAttempt.isPending}
          onClick={() => {
            if (isLast) void handleSubmit();
            else setIndex(index + 1);
          }}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--nl-primary)] px-6 text-sm font-bold text-[var(--nl-cream)] transition hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
        >
          <span>
            {submitAttempt.isPending
              ? "Scoring…"
              : isLast
                ? "Submit quiz"
                : "Next question"}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
