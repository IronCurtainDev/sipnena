import { useCallback, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useUpsertProgressMutation } from "@/features/student/use-student-courses";
import type { CourseLessonBundle } from "./course-lesson-model";

export function useLessonScreenActions(options: {
  teacherPreview?: boolean;
  courseIdOverride?: string;
  resolvedCourseId: string;
  resolvedLessonId: string;
  studentId: string;
  bundle: CourseLessonBundle | null;
}) {
  const navigate = useNavigate();
  const upsertProgress = useUpsertProgressMutation();
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const markCompleted = () => {
    if (options.teacherPreview || !options.studentId) return;
    void upsertProgress
      .mutateAsync({
        courseId: options.resolvedCourseId,
        lessonId: options.resolvedLessonId,
        status: "completed",
      })
      .then(() => showToast("Marked as completed!"))
      .catch((err: unknown) => {
        showToast(
          err instanceof Error ? err.message : "Could not save progress.",
        );
      });
  };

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

  const handleNavTab = (tab: string, setActiveNav: (tab: string) => void) => {
    if (options.teacherPreview) return;
    setActiveNav(tab);
    if (tab === "home") void navigate({ to: "/student" });
    else if (tab === "courses" || tab === "saved")
      void navigate({ to: "/student/courses" });
    else if (tab === "me" || tab === "profile")
      void navigate({ to: "/student/me" });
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
    setIsPlaying(options.bundle?.byId[id]?.kind === "video");
    showToast(
      options.bundle?.byId[id]?.kind === "quiz"
        ? "Started Section Checkpoint Quiz"
        : "Lesson loaded",
    );
  };

  return {
    toastMsg,
    showToast,
    markCompleted,
    goBackToCourse,
    handleNavTab,
    handleSelectLesson,
  };
}
