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

export { ReadingLessonCard } from "./reading-lesson-card";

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
