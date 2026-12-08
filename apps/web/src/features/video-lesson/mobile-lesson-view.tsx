import { useState } from "react";
import { ArrowLeft, Bookmark } from "lucide-react";
import type { CourseLessonCopy } from "./course-lesson-copy";
import {
  flatLessons,
  nextItemId,
  nextQuizItem,
  prevItemId,
  type CourseLessonBundle,
} from "./course-lesson-model";
import { readingStageShowsOverview } from "./lesson-detail-tabs";
import { LessonDiscussionTab } from "./lesson-discussion-tab";
import { LessonDownloadsTab } from "./lesson-downloads-tab";
import { LessonNotesTab } from "./lesson-notes-tab";
import { LessonOverviewTab } from "./lesson-overview-tab";
import { LessonStageContent } from "./lesson-stage-content";
import { MobileLessonPlaylist } from "./mobile-lesson-playlist";
import { lessonTitle } from "./playlist-copy";
import type { VideoLessonStrings } from "./strings";
import type { WatchProgressPayload } from "./use-watch-tracker";

interface MobileLessonViewProps {
  t: VideoLessonStrings;
  isDone: boolean;
  completing?: boolean;
  savingNote?: boolean;
  canWriteProgress?: boolean;
  onToggleComplete?: () => void;
  onSaveNote?: (note: string) => Promise<void> | void;
  onProgressReport?: (payload: WatchProgressPayload) => void;
  isSaved?: boolean;
  onToggleSave?: () => void;
  activeLessonId: string;
  onSelectLesson: (id: string, isLocked?: boolean) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onBack: () => void;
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

export function MobileLessonView({
  t,
  isDone,
  completing = false,
  savingNote = false,
  canWriteProgress = false,
  onToggleComplete,
  onSaveNote,
  onProgressReport,
  isSaved = false,
  onToggleSave,
  activeLessonId,
  onSelectLesson,
  isPlaying,
  onTogglePlay,
  onBack,
  backLabel,
  onQuizCompleted,
  onLessonFinished,
  onToast,
  bundle,
  lessonCopy,
  teacherPreview = false,
}: MobileLessonViewProps) {
  const [mobileTab, setMobileTab] = useState<
    "lessons" | "notes" | "discussion" | "files"
  >("lessons");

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

  const tabs = [
    {
      id: "lessons" as const,
      label: `${t.mobileTabLessons} (${lessons.length})`,
    },
    { id: "notes" as const, label: t.mobileTabNotes },
    { id: "discussion" as const, label: t.tabDiscussion },
    { id: "files" as const, label: t.mobileTabFiles },
  ];

  return (
    <div className="flex flex-col gap-4 lg:hidden">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="lesson-back-button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-sm font-bold text-[var(--nl-primary)]"
          aria-label={backLabel ?? "Back to course"}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="max-w-[11rem] truncate">
            {backLabel ?? t.breadcrumbBack}
          </span>
        </button>

        {onToggleSave ? (
          <button
            type="button"
            onClick={onToggleSave}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
              isSaved
                ? "border-[var(--nl-primary)]/30 bg-[var(--nl-olive)] text-[var(--nl-primary)]"
                : "border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-secondary)]"
            }`}
            aria-label={isSaved ? "Remove bookmark" : "Bookmark lesson"}
          >
            <Bookmark
              className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </button>
        ) : null}
      </div>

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
        compactVideo
        teacherPreview={teacherPreview}
        followQuiz={followQuiz}
        prevLesson={prevLesson}
        nextLesson={nextLesson}
        filesCount={authored?.files.length ?? 0}
        lessonCopy={lessonCopy}
        onTogglePlay={onTogglePlay}
        onToggleComplete={onToggleComplete}
        onOpenFiles={() => setMobileTab("files")}
        onSelectLesson={onSelectLesson}
        onQuizCompleted={onQuizCompleted}
        onLessonFinished={onLessonFinished}
        onProgressReport={onProgressReport}
        onToast={onToast}
      />

      {!isQuiz && (!bundle || authored) ? (
        <>
          <div className="flex border-b border-[var(--nl-border)] text-xs font-bold text-[var(--nl-text-secondary)]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`flex min-h-[46px] flex-1 items-center justify-center border-b-2 px-1 ${
                  mobileTab === tab.id
                    ? "border-[var(--nl-primary)] text-[var(--nl-primary)]"
                    : "border-transparent"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {mobileTab === "notes" ? (
              <div className="space-y-5">
                {readingStageShowsOverview(authored) ? null : (
                  <LessonOverviewTab
                    t={t}
                    authored={authored}
                    emptyLabel={lessonCopy?.emptyOverview}
                  />
                )}
                <LessonNotesTab
                  lessonKey={activeLessonId}
                  savedNote={authored?.studentNotes}
                  onSaveNote={onSaveNote}
                  savingNote={savingNote}
                  onToast={onToast}
                  revisionNotes={authored?.revisionNotes}
                  emptyLabel={lessonCopy?.emptyNotes}
                />
              </div>
            ) : null}
            {mobileTab === "discussion" ? (
              <LessonDiscussionTab
                courseId={bundle?.resolvedCourseId}
                lessonTitle={currentTitle}
                teacherPreview={teacherPreview}
                onToast={onToast}
              />
            ) : null}
            {mobileTab === "files" ? (
              <LessonDownloadsTab
                onToast={onToast}
                items={authored?.files}
                emptyLabel={lessonCopy?.emptyFiles}
              />
            ) : null}
            {mobileTab === "lessons" ? (
              <MobileLessonPlaylist
                t={t}
                activeLessonId={activeLessonId}
                onSelectLesson={onSelectLesson}
                playlist={bundle ? playlist : undefined}
                emptyLabel={lessonCopy?.emptyPlaylist}
              />
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
