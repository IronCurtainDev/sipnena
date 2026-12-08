import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { VIDEO_COMPLETION_THRESHOLD_PERCENT } from "@repo/contracts";
import { upsertStudentProgress } from "@/features/student/api-student-courses";
import { useUpsertProgressMutation } from "@/features/student/use-student-courses";
import type { CourseLessonBundle } from "./course-lesson-model";
import {
  toWatchProgressApiFields,
  type WatchProgressPayload,
} from "./use-watch-tracker";

export function useLessonScreenActions(options: {
  teacherPreview?: boolean;
  enrolled?: boolean;
  courseIdOverride?: string;
  resolvedCourseId: string;
  resolvedLessonId: string;
  studentId: string;
  bundle: CourseLessonBundle | null;
}) {
  const navigate = useNavigate();
  const upsertProgress = useUpsertProgressMutation();
  const completingRef = useRef<string | null>(null);
  const openedRef = useRef<Set<string>>(new Set());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [savingNote, setSavingNote] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const canWriteProgress =
    !options.teacherPreview &&
    Boolean(options.studentId) &&
    Boolean(options.enrolled) &&
    Boolean(options.resolvedCourseId) &&
    Boolean(options.resolvedLessonId) &&
    Boolean(options.bundle?.byId[options.resolvedLessonId]);

  useEffect(() => {
    if (!canWriteProgress) return;
    const key = `${options.resolvedCourseId}:${options.resolvedLessonId}`;
    if (openedRef.current.has(key)) return;
    openedRef.current.add(key);
    void upsertStudentProgress(
      {
        courseId: options.resolvedCourseId,
        lessonId: options.resolvedLessonId,
        status: "in-progress",
        markOpened: true,
      },
      { skipRefresh: false },
    ).catch(() => undefined);
  }, [canWriteProgress, options.resolvedCourseId, options.resolvedLessonId]);

  const reportWatchProgress = useCallback(
    (payload: WatchProgressPayload) => {
      if (!canWriteProgress) return;
      void upsertStudentProgress(
        {
          courseId: options.resolvedCourseId,
          lessonId: options.resolvedLessonId,
          status: "in-progress",
          ...toWatchProgressApiFields(payload),
        },
        {
          keepalive: payload.keepalive,
          skipRefresh: Boolean(payload.keepalive),
        },
      ).catch(() => undefined);
    },
    [canWriteProgress, options.resolvedCourseId, options.resolvedLessonId],
  );

  const markCompleted = useCallback(
    (payload?: WatchProgressPayload, opts?: { quiet?: boolean }) => {
      if (!canWriteProgress) return;
      const key = `${options.resolvedCourseId}:${options.resolvedLessonId}`;
      if (completingRef.current === key) return;
      const alreadyDone = options.bundle?.playlist
        .flatMap((section) => section.lessons)
        .some(
          (lesson) =>
            lesson.id === options.resolvedLessonId && lesson.isCompleted,
        );
      if (alreadyDone) {
        if (!opts?.quiet) showToast("Already completed");
        return;
      }
      completingRef.current = key;
      void upsertProgress
        .mutateAsync({
          courseId: options.resolvedCourseId,
          lessonId: options.resolvedLessonId,
          status: "completed",
          ...toWatchProgressApiFields(payload),
        })
        .then(() => {
          if (!opts?.quiet) showToast("Lesson marked as completed.");
        })
        .catch((err: unknown) => {
          showToast(
            err instanceof Error ? err.message : "Could not save progress.",
          );
        })
        .finally(() => {
          if (completingRef.current === key) completingRef.current = null;
        });
    },
    [
      canWriteProgress,
      options.bundle,
      options.resolvedCourseId,
      options.resolvedLessonId,
      showToast,
      upsertProgress,
    ],
  );

  const toggleCompleted = useCallback(
    (currentlyDone: boolean) => {
      if (!canWriteProgress) {
        showToast("Enroll in this course to save completion progress.");
        return;
      }
      const authored = options.bundle?.byId[options.resolvedLessonId];
      if (authored?.kind === "video") {
        showToast(
          `Watch at least ${VIDEO_COMPLETION_THRESHOLD_PERCENT}% of the video to complete this lesson.`,
        );
        return;
      }
      void upsertProgress
        .mutateAsync({
          courseId: options.resolvedCourseId,
          lessonId: options.resolvedLessonId,
          status: currentlyDone ? "in-progress" : "completed",
          allowStatusReset: currentlyDone,
        })
        .then(() => {
          showToast(
            currentlyDone
              ? "Lesson marked in progress."
              : "Lesson marked as completed.",
          );
        })
        .catch((err: unknown) => {
          showToast(
            err instanceof Error ? err.message : "Could not update progress.",
          );
        });
    },
    [
      canWriteProgress,
      options.bundle,
      options.resolvedCourseId,
      options.resolvedLessonId,
      showToast,
      upsertProgress,
    ],
  );

  const saveStudentNote = useCallback(
    async (note: string) => {
      if (!canWriteProgress) {
        showToast("Enroll in this course to sync study notes.");
        return;
      }
      setSavingNote(true);
      try {
        await upsertProgress.mutateAsync({
          courseId: options.resolvedCourseId,
          lessonId: options.resolvedLessonId,
          status: "in-progress",
          studentNotes: note,
        });
        showToast("Study notes saved.");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not save notes.");
      } finally {
        setSavingNote(false);
      }
    },
    [
      canWriteProgress,
      options.resolvedCourseId,
      options.resolvedLessonId,
      showToast,
      upsertProgress,
    ],
  );

  const recordQuizResult = useCallback(
    (score: number, total: number, passed: boolean) => {
      if (!canWriteProgress) return;
      void upsertProgress
        .mutateAsync({
          courseId: options.resolvedCourseId,
          lessonId: options.resolvedLessonId,
          status: passed ? "completed" : "in-progress",
          quizAttempt: {
            quizId: options.resolvedLessonId,
            score,
            total,
            at: new Date().toISOString(),
          },
        })
        .then(() =>
          showToast(
            passed
              ? `Quiz passed · ${score}/${total}`
              : `Quiz saved · ${score}/${total}`,
          ),
        )
        .catch((err: unknown) => {
          showToast(
            err instanceof Error ? err.message : "Could not save quiz result.",
          );
        });
    },
    [
      canWriteProgress,
      options.resolvedCourseId,
      options.resolvedLessonId,
      showToast,
      upsertProgress,
    ],
  );

  const goBackToCourse = () => {
    if (options.courseIdOverride) {
      void navigate({
        to: "/teacher/courses/$courseId",
        params: { courseId: options.courseIdOverride },
      });
      return;
    }
    void navigate({
      to: "/student/courses/$courseId",
      params: { courseId: options.resolvedCourseId },
    });
  };

  const handleSelectLesson = (
    id: string,
    isLocked: boolean | undefined,
    setActiveLessonId: (id: string) => void,
    setIsPlaying: (playing: boolean) => void,
  ) => {
    if (id === "course-completed") {
      if (options.teacherPreview) {
        showToast("End of course reached (teacher preview).");
        return;
      }
      void navigate({ to: "/student/course-completed" });
      return;
    }
    if (isLocked) {
      showToast(
        "This lesson is locked. Complete previous unit quizzes to unlock.",
      );
      return;
    }
    setActiveLessonId(id);
    setIsPlaying(false);
    if (!options.teacherPreview && options.resolvedCourseId) {
      void navigate({
        to: "/student/courses/$courseId/lesson",
        params: { courseId: options.resolvedCourseId },
        search: { lessonId: id },
      });
    }
  };

  return {
    toastMsg,
    showToast,
    canWriteProgress,
    completing: upsertProgress.isPending,
    savingNote,
    markCompleted,
    toggleCompleted,
    reportWatchProgress,
    saveStudentNote,
    recordQuizResult,
    goBackToCourse,
    handleSelectLesson,
  };
}
