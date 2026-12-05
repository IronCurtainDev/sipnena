import { useCallback, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { CourseProgress } from "@repo/contracts";
import {
  useSelfEnrollMutation,
  useStudentProgress,
} from "@/features/student/use-student-courses";
import type { CourseDetailData } from "./mock-data";

export interface CourseResume {
  lessonId: string | null;
  lessonTitle?: string;
  completed: number;
  total: number;
  percent: number;
  started: boolean;
}

function resumeFromProgress(
  course: CourseDetailData,
  progress: CourseProgress[],
): CourseResume {
  const lessons = course.modules.flatMap((module) => module.lessons);
  const completedIds = new Set(
    progress
      .filter((row) => row.status === "completed")
      .map((row) => row.lessonId),
  );
  const completed = lessons.filter((l) => completedIds.has(l.id)).length;
  const total = lessons.length;
  const next = lessons.find((l) => !completedIds.has(l.id)) ?? lessons[0];
  return {
    lessonId: next?.id ?? null,
    lessonTitle: next?.title,
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    started: completed > 0,
  };
}

/** Tracks where an enrolled student should pick up, and opens that lesson. */
export function useCourseResume(course: CourseDetailData | null) {
  const navigate = useNavigate();
  const progressQuery = useStudentProgress(course?.id);
  const selfEnroll = useSelfEnrollMutation();

  const resume = useMemo<CourseResume | null>(() => {
    if (!course) return null;
    return resumeFromProgress(course, progressQuery.data?.data ?? []);
  }, [course, progressQuery.data?.data]);

  const startLearning = useCallback(() => {
    if (!course) return;
    void selfEnroll.mutateAsync(course.id).catch(() => {
      // Assigned courses without teacher access stay locked; the lesson guard handles it.
    });
    void navigate({
      to: "/student/courses/$courseId/lesson",
      params: { courseId: course.id },
      search: resume?.lessonId ? { lessonId: resume.lessonId } : {},
    });
  }, [course, navigate, resume, selfEnroll]);

  return { resume, startLearning };
}
