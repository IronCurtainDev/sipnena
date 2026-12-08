import { useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import type { CourseLessonCopy } from "./course-lesson-copy";
import {
  flatLessons,
  nextItemId,
  nextQuizItem,
  prevItemId,
  type CourseLessonBundle,
} from "./course-lesson-model";
import { LessonDetailTabs } from "./lesson-detail-tabs";
import { LessonPlaylistSidebar } from "./lesson-playlist-sidebar";
import { LessonStageContent } from "./lesson-stage-content";
import { lessonTitle } from "./playlist-copy";
import type { VideoLessonStrings } from "./strings";
import type { WatchProgressPayload } from "./use-watch-tracker";

interface DesktopLessonViewProps {
  t: VideoLessonStrings;
  isPlaying: boolean;
  onTogglePlay: () => void;
  isDone: boolean;
  completing?: boolean;
  savingNote?: boolean;
  canWriteProgress?: boolean;
  onToggleComplete?: () => void;
  onSaveNote?: (note: string) => Promise<void> | void;
  onProgressReport?: (payload: WatchProgressPayload) => void;
  isSaved: boolean;
  onToggleSave: () => void;
  activeLessonId: string;
  onSelectLesson: (id: string, isLocked?: boolean) => void;
  activeTab: "overview" | "notes" | "discussion" | "downloads";
  setActiveTab: (
    tab: "overview" | "notes" | "discussion" | "downloads",
  ) => void;
  onBackToCourse: () => void;
  onCourseTitleClick?: () => void;
  backLabel?: string;
  onQuizCompleted?: (
    score: number,
    total: number,
    passed: boolean,
    answers: Record<number, string>,
  ) => void;
  onLessonFinished?: (payload?: WatchProgressPayload) => void;
  onToast: (msg: string) => void;
  bundle?: CourseLessonBundle;
  lessonCopy?: CourseLessonCopy;
  teacherPreview?: boolean;
}

export function DesktopLessonView({
  t,
  isPlaying,
  onTogglePlay,
  isDone,
  completing = false,
  savingNote = false,
  canWriteProgress = false,
  onToggleComplete,
  onSaveNote,
  onProgressReport,
  isSaved,
  onToggleSave,
  activeLessonId,
  onSelectLesson,
  activeTab,
  setActiveTab,
  onBackToCourse,
  onCourseTitleClick,
  backLabel,
  onQuizCompleted,
  onLessonFinished,
  onToast,
  bundle,
  lessonCopy,
  teacherPreview = false,
}: DesktopLessonViewProps) {
  const [playlistOpen, setPlaylistOpen] = useState(true);
  const playlist = bundle?.playlist ?? [];
  const lessons = flatLessons(playlist);
  const currentLesson = lessons.find((lesson) => lesson.id === activeLessonId);
  const authored = bundle?.byId[activeLessonId];
  const isQuiz = bundle
    ? authored?.kind === "quiz"
    : activeLessonId.startsWith("quiz");
  const followQuiz = bundle ? nextQuizItem(playlist, activeLessonId) : null;
  const currentTitle = currentLesson
    ? lessonTitle("en", currentLesson.id, currentLesson.titleKey)
    : t.lessonTitle;
  const prevId = prevItemId(playlist, activeLessonId);
  const nextId = nextItemId(playlist, activeLessonId);
  const prevLesson = prevId ? lessons.find((i) => i.id === prevId) : undefined;
  const nextLesson = nextId ? lessons.find((i) => i.id === nextId) : undefined;
  const filesCount = authored?.files.length ?? 0;
  const effectiveBackLabel = !playlistOpen
    ? "Back to Lessons"
    : (backLabel ?? t.breadcrumbBack);
  const handleTopBack = () => {
    if (!playlistOpen) {
      setPlaylistOpen(true);
      return;
    }
    onBackToCourse();
  };

  return (
    <div
      className={`hidden min-w-0 flex-1 flex-col gap-4 lg:flex ${
        teacherPreview ? "px-6 py-5 xl:px-8" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            data-testid="lesson-back-button"
            onClick={handleTopBack}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)]/60 px-3 text-sm font-bold text-[var(--nl-primary)] transition hover:bg-[var(--nl-olive)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{effectiveBackLabel}</span>
          </button>
          {bundle?.courseTitle ? (
            <div className="min-w-0">
              {onCourseTitleClick ? (
                <button
                  type="button"
                  onClick={onCourseTitleClick}
                  className="block max-w-full truncate text-left text-sm font-extrabold text-[var(--nl-text-main)] hover:text-[var(--nl-primary)] hover:underline"
                >
                  {bundle.courseTitle}
                </button>
              ) : (
                <p className="truncate text-sm font-extrabold text-[var(--nl-text-main)]">
                  {bundle.courseTitle}
                </p>
              )}
              {authored?.unitTitle ? (
                <p className="truncate text-xs font-medium text-[var(--nl-text-muted)]">
                  {authored.unitTitle}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleSave}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
              isSaved
                ? "border-[var(--nl-primary)]/30 bg-[var(--nl-olive)] text-[var(--nl-primary)]"
                : "border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-secondary)] hover:bg-[var(--nl-cream)]"
            }`}
            aria-label={isSaved ? "Remove bookmark" : "Bookmark lesson"}
          >
            <Bookmark
              className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            data-testid="lesson-focus-toggle"
            onClick={() => setPlaylistOpen((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-xs font-bold text-[var(--nl-primary)] transition hover:bg-[var(--nl-olive)]"
          >
            {playlistOpen ? (
              <>
                <PanelRightClose className="h-4 w-4" aria-hidden="true" />
                <span>Focus mode</span>
              </>
            ) : (
              <>
                <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
                <span>Show lessons</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div
        className={`grid items-start gap-5 2xl:gap-6 ${
          playlistOpen
            ? "lg:grid-cols-[minmax(0,1.65fr)_minmax(310px,370px)] xl:grid-cols-[minmax(0,1.8fr)_minmax(340px,400px)] 2xl:grid-cols-[minmax(0,2fr)_420px]"
            : "grid-cols-1"
        }`}
      >
        <div className="min-w-0 space-y-4">
          <LessonStageContent
            t={t}
            bundle={bundle}
            playlist={playlist}
            authored={authored}
            activeLessonId={activeLessonId}
            currentTitle={currentTitle}
            currentNumber={currentLesson?.number ?? 1}
            totalLessons={lessons.length}
            isQuiz={isQuiz}
            isDone={isDone}
            isPlaying={isPlaying}
            completing={completing}
            canWriteProgress={canWriteProgress}
            teacherPreview={teacherPreview}
            followQuiz={followQuiz}
            prevLesson={prevLesson}
            nextLesson={nextLesson}
            filesCount={filesCount}
            lessonCopy={lessonCopy}
            onTogglePlay={onTogglePlay}
            onToggleComplete={onToggleComplete}
            onOpenFiles={() => setActiveTab("downloads")}
            onSelectLesson={onSelectLesson}
            onQuizCompleted={onQuizCompleted}
            onLessonFinished={onLessonFinished}
            onProgressReport={onProgressReport}
            onToast={onToast}
          />

          {!isQuiz && (!bundle || authored) ? (
            <LessonDetailTabs
              t={t}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              activeLessonId={activeLessonId}
              courseId={bundle?.resolvedCourseId}
              lessonTitle={currentTitle}
              authored={authored}
              filesCount={filesCount}
              savingNote={savingNote}
              teacherPreview={teacherPreview}
              emptyOverview={lessonCopy?.emptyOverview}
              emptyNotes={lessonCopy?.emptyNotes}
              emptyFiles={lessonCopy?.emptyFiles}
              onSaveNote={onSaveNote}
              onToast={onToast}
            />
          ) : null}
        </div>

        {playlistOpen ? (
          <LessonPlaylistSidebar
            t={t}
            activeLessonId={activeLessonId}
            onSelectLesson={onSelectLesson}
            onToast={onToast}
            playlist={bundle ? playlist : undefined}
            files={bundle ? bundle.sidebarFiles : undefined}
            quizzes={
              bundle
                ? bundle.sidebarQuizzes.map((quiz) => ({
                    id: quiz.id,
                    title: quiz.title,
                    meta:
                      quiz.metaLabel ??
                      (quiz.questionCount > 0
                        ? `${quiz.questionCount} questions`
                        : "Checkpoint quiz"),
                  }))
                : undefined
            }
            totalWatchedSec={bundle?.totalWatchedSec}
            teacherPreview={teacherPreview}
            lessonCopy={lessonCopy}
          />
        ) : null}
      </div>
    </div>
  );
}
