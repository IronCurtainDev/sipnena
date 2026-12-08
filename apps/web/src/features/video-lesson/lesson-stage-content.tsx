import { useState } from "react";
import { youtubePosterUrl } from "@/lib/youtube";
import { AssignmentLessonPanel } from "./assignment-panel";
import type { CourseLessonCopy } from "./course-lesson-copy";
import type {
  AuthoredLessonView,
  CourseLessonBundle,
} from "./course-lesson-model";
import {
  CourseInlineQuiz,
  FollowQuizBanner,
  LabPanel,
  ReadingLessonCard,
} from "./lesson-activity";
import { LessonActionBar } from "./lesson-action-bar";
import { LessonDeadlineBanner } from "./lesson-deadline-banner";
import { lessonCounter } from "./playlist-copy";
import type { VideoLessonStrings } from "./strings";
import type { LessonPlaylistItem, PlaylistSection } from "./types";
import type {
  WatchCoverageSnapshot,
  WatchProgressPayload,
} from "./use-watch-tracker";
import { VideoPlayer } from "./video-player";

interface LessonStageContentProps {
  t: VideoLessonStrings;
  bundle?: CourseLessonBundle;
  playlist: PlaylistSection[];
  authored?: AuthoredLessonView;
  activeLessonId: string;
  currentTitle: string;
  currentNumber: number;
  totalLessons: number;
  isQuiz: boolean;
  isDone: boolean;
  isPlaying: boolean;
  completing: boolean;
  canWriteProgress: boolean;
  compactVideo?: boolean;
  teacherPreview: boolean;
  followQuiz: LessonPlaylistItem | null;
  prevLesson?: LessonPlaylistItem;
  nextLesson?: LessonPlaylistItem;
  filesCount: number;
  lessonCopy?: CourseLessonCopy;
  onTogglePlay: () => void;
  onToggleComplete?: () => void;
  onOpenFiles?: () => void;
  onSelectLesson: (id: string, isLocked?: boolean) => void;
  onQuizCompleted?: (
    score: number,
    total: number,
    passed: boolean,
    answers: Record<number, string>,
  ) => void;
  onLessonFinished?: (payload?: WatchProgressPayload) => void;
  onProgressReport?: (payload: WatchProgressPayload) => void;
  onToast: (msg: string) => void;
}

export function LessonStageContent(props: LessonStageContentProps) {
  const {
    t,
    bundle,
    playlist,
    authored,
    activeLessonId,
    currentTitle,
    currentNumber,
    totalLessons,
    isQuiz,
    isDone,
    isPlaying,
    completing,
    canWriteProgress,
    compactVideo = false,
    teacherPreview,
    followQuiz,
    prevLesson,
    nextLesson,
    filesCount,
    lessonCopy,
    onTogglePlay,
    onToggleComplete,
    onOpenFiles,
    onSelectLesson,
    onQuizCompleted,
    onLessonFinished,
    onProgressReport,
    onToast,
  } = props;

  const [liveCoverage, setLiveCoverage] = useState<{
    lessonId: string;
    watchedPercent: number;
    uniqueWatchedSec: number;
  } | null>(null);

  const adjacentPrev = prevLesson
    ? {
        id: prevLesson.id,
        title: prevLesson.titleKey,
        isLocked: prevLesson.isLocked,
      }
    : null;
  const adjacentNext = nextLesson
    ? {
        id: nextLesson.id,
        title: nextLesson.titleKey,
        isLocked: nextLesson.isLocked,
      }
    : null;

  if (bundle && !authored) {
    return (
      <p className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-base text-[var(--nl-text-secondary)]">
        {lessonCopy?.emptyPlaylist}
      </p>
    );
  }

  if (isQuiz) {
    return (
      <>
        <LessonDeadlineBanner dueAt={authored?.dueAt} isDone={isDone} />
        <CourseInlineQuiz
          activeLessonId={activeLessonId}
          authored={authored}
          bundle={bundle}
          playlist={playlist}
          lessonCopy={lessonCopy}
          teacherPreview={teacherPreview}
          onSelectLesson={onSelectLesson}
          onQuizCompleted={onQuizCompleted}
          onToast={onToast}
        />
        <LessonActionBar
          t={t}
          lessonTitle={currentTitle}
          lessonCounter={lessonCounter("en", currentNumber, totalLessons || 1)}
          unitTitle={authored?.unitTitle}
          isDone={isDone}
          canToggleComplete={false}
          prevLesson={adjacentPrev}
          nextLesson={adjacentNext}
          onSelectLesson={onSelectLesson}
          courseMode={Boolean(bundle)}
        />
      </>
    );
  }

  return (
    <>
      {authored?.kind !== "assignment" ? (
        <LessonDeadlineBanner dueAt={authored?.dueAt} isDone={isDone} />
      ) : null}

      {authored?.kind === "assignment" && authored.assignment ? (
        <AssignmentLessonPanel
          lessonId={activeLessonId}
          courseId={bundle?.resolvedCourseId ?? ""}
          title={authored.title}
          instructions={authored.assignment.instructions}
          dueAt={authored.assignment.dueAt}
          maxScore={authored.assignment.maxScore}
          submissionMode={authored.assignment.submissionMode}
          attachmentName={authored.assignment.attachmentName}
          attachmentUrl={authored.assignment.attachmentUrl}
          onToast={onToast}
        />
      ) : authored?.kind === "reading" ? (
        <ReadingLessonCard authored={authored} onToast={onToast} />
      ) : authored?.kind === "lab" ? (
        <LabPanel
          kicker={lessonCopy?.labKicker}
          title={authored.title}
          prompt={authored.labPrompt}
          className="space-y-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 sm:p-6"
        />
      ) : (
        <div className={compactVideo ? "-mx-4 sm:mx-0" : undefined}>
          <VideoPlayer
            key={`${activeLessonId}:${authored?.videoItem?.url ?? ""}`}
            t={t}
            isPlaying={isPlaying}
            isDone={isDone}
            initialPositionSec={authored?.lastPositionSec ?? 0}
            initialWatchedRanges={authored?.watchedRanges}
            initialDurationSec={
              authored?.videoDurationSec ??
              (authored?.durationMin ? authored.durationMin * 60 : 0)
            }
            onTogglePlay={onTogglePlay}
            onToast={onToast}
            onLessonFinished={onLessonFinished}
            onProgressReport={onProgressReport}
            onCoverageChange={(snap: WatchCoverageSnapshot) =>
              setLiveCoverage({
                lessonId: activeLessonId,
                watchedPercent: snap.watchedPercent,
                uniqueWatchedSec: snap.uniqueWatchedSec,
              })
            }
            src={authored?.videoItem?.url}
            poster={
              youtubePosterUrl(authored?.videoItem?.url) ??
              bundle?.coverImageUrl ??
              undefined
            }
            compact={compactVideo}
          />
        </div>
      )}

      <LessonActionBar
        t={t}
        lessonTitle={currentTitle}
        lessonCounter={lessonCounter("en", currentNumber, totalLessons || 1)}
        unitTitle={authored?.unitTitle}
        watchedSec={Math.max(
          authored?.watchedSec ?? 0,
          liveCoverage?.lessonId === activeLessonId
            ? liveCoverage.uniqueWatchedSec
            : 0,
        )}
        watchedPercent={Math.max(
          authored?.watchedPercent ?? 0,
          liveCoverage?.lessonId === activeLessonId
            ? liveCoverage.watchedPercent
            : 0,
        )}
        isVideoLesson={!authored || authored.kind === "video"}
        viewCount={authored?.viewCount}
        isDone={isDone}
        canToggleComplete={
          canWriteProgress &&
          authored?.kind !== "assignment" &&
          authored?.kind !== "video"
        }
        completing={completing}
        onToggleComplete={onToggleComplete}
        filesCount={filesCount}
        onOpenFiles={onOpenFiles}
        prevLesson={adjacentPrev}
        nextLesson={adjacentNext}
        onSelectLesson={onSelectLesson}
        courseMode={Boolean(bundle)}
      />

      <FollowQuizBanner
        t={t}
        bundle={bundle}
        followQuiz={followQuiz}
        sampleDetail="Checkpoint quiz"
        onSelectLesson={onSelectLesson}
      />
    </>
  );
}
