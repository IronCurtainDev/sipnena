import { BookOpen } from "lucide-react";
import { ApiInlineQuizPlayer } from "./api-inline-quiz";
import type { CourseLessonCopy } from "./course-lesson-copy";
import {
  nextItemId,
  type AuthoredLessonView,
  type CourseLessonBundle,
} from "./course-lesson-model";
import { InlineQuizPlayer } from "./inline-quiz-player";
import { SectionQuizBanner } from "./section-quiz-banner";
import type { VideoLessonStrings } from "./strings";
import type { LessonPlaylistItem, PlaylistSection } from "./types";

export function LabPanel({
  kicker,
  title,
  prompt,
  className,
}: {
  kicker?: string;
  title: string;
  prompt: string;
  className: string;
}) {
  return (
    <section className={className}>
      <p className="text-sm font-semibold text-[var(--nl-primary)]">{kicker}</p>
      <h2 className="text-2xl font-bold text-[var(--nl-text-main)]">{title}</h2>
      <p className="text-base leading-relaxed text-[var(--nl-text-secondary)]">
        {prompt}
      </p>
    </section>
  );
}

export function ReadingLessonCard({
  authored,
}: {
  authored: AuthoredLessonView;
}) {
  return (
    <article className="space-y-5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 sm:p-7">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--nl-olive)] px-3 py-1 text-xs font-bold text-[var(--nl-primary)]">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Reading Guide
        </span>
        {authored.durationMin ? (
          <span className="text-xs font-semibold text-[var(--nl-text-muted)]">
            ~{authored.durationMin} min read
          </span>
        ) : null}
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-[var(--nl-text-main)] sm:text-2xl">
          {authored.overviewTitle || authored.title}
        </h2>
        {authored.overviewBody ? (
          <p className="max-w-prose text-base leading-relaxed text-[var(--nl-text-secondary)]">
            {authored.overviewBody}
          </p>
        ) : null}
      </div>
      {authored.formula ? (
        <p className="rounded-xl bg-[var(--nl-olive)] px-4 py-3 text-sm font-bold text-[var(--nl-text-main)]">
          {authored.formula}
        </p>
      ) : null}
      {authored.rules.length > 0 ? (
        <ol className="space-y-3 border-t border-[var(--nl-border)] pt-4">
          {authored.rules.map((rule, idx) => (
            <li key={`${rule.title}-${idx}`} className="space-y-1">
              <p className="text-sm font-bold text-[var(--nl-primary)]">
                {idx + 1}. {rule.title}
              </p>
              <p className="max-w-prose text-sm leading-relaxed text-[var(--nl-text-secondary)]">
                {rule.body}
              </p>
            </li>
          ))}
        </ol>
      ) : null}
    </article>
  );
}

export function CourseInlineQuiz({
  activeLessonId,
  authored,
  bundle,
  playlist,
  lessonCopy,
  teacherPreview = false,
  onSelectLesson,
  onQuizCompleted,
  onToast,
}: {
  activeLessonId: string;
  authored?: AuthoredLessonView;
  bundle?: CourseLessonBundle;
  playlist: PlaylistSection[];
  lessonCopy?: CourseLessonCopy;
  teacherPreview?: boolean;
  onSelectLesson: (id: string, isLocked?: boolean) => void;
  onQuizCompleted?: (
    score: number,
    total: number,
    passed: boolean,
    answers: Record<number, string>,
  ) => void;
  onToast: (msg: string) => void;
}) {
  const handleNext = () => {
    if (!bundle) {
      onSelectLesson(
        activeLessonId === "quiz-sec2" ? "course-completed" : "les5",
      );
      return;
    }
    onSelectLesson(nextItemId(playlist, activeLessonId) ?? "course-completed");
  };

  if (
    !teacherPreview &&
    authored?.quizId &&
    bundle?.resolvedCourseId &&
    (!authored.questions || authored.questions.length === 0)
  ) {
    return (
      <ApiInlineQuizPlayer
        key={`${activeLessonId}:${authored.quizId}`}
        courseId={bundle.resolvedCourseId}
        lessonId={activeLessonId}
        quizId={authored.quizId}
        fallbackTitle={authored.quizTitle}
        pastAttempts={authored.quizAttempts}
        onNextLesson={handleNext}
        onToast={onToast}
      />
    );
  }

  return (
    <InlineQuizPlayer
      key={activeLessonId}
      quizId={activeLessonId}
      questions={
        authored?.kind === "quiz" ? (authored.questions ?? []) : undefined
      }
      introTitle={authored?.quizTitle}
      scoreLabel={lessonCopy?.scoreLabel}
      onQuizCompleted={(result, answers) =>
        onQuizCompleted?.(
          result.score,
          result.totalQuestions,
          result.isPassed,
          answers,
        )
      }
      onNextLesson={handleNext}
      onToast={onToast}
    />
  );
}

export function FollowQuizBanner({
  t,
  bundle,
  followQuiz,
  sampleDetail,
  onSelectLesson,
}: {
  t: VideoLessonStrings;
  bundle?: CourseLessonBundle;
  followQuiz: LessonPlaylistItem | null;
  sampleDetail: string;
  onSelectLesson: (id: string, isLocked?: boolean) => void;
}) {
  if (bundle && !followQuiz) return null;
  const authored = followQuiz ? bundle?.byId[followQuiz.id] : undefined;
  const detail = followQuiz
    ? authored?.questions?.length
      ? `${authored.questions.length} questions`
      : followQuiz.duration
    : sampleDetail;
  return (
    <SectionQuizBanner
      eyebrow={t.sectionQuizEyebrow}
      quizTitle={
        authored?.quizTitle ?? followQuiz?.titleKey ?? t.sectionQuizTitle
      }
      detail={detail}
      ctaLabel={t.sectionQuizCta}
      onTakeQuiz={() => onSelectLesson(followQuiz?.id ?? "quiz-sec2")}
    />
  );
}
