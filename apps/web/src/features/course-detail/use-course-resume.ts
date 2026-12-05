import { useCallback, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  enrollActiveStudentInCourse,
  getCourseResumeTarget,
  type CourseStoreState,
} from "@/data/courses";
import type { CourseDetailData } from "./mock-data";

export interface CourseResume {
  lessonId: string | null;
  lessonTitle?: string;
  completed: number;
  total: number;
  percent: number;
  started: boolean;
}

/** Tracks where an enrolled student should pick up, and opens that lesson. */
export function useCourseResume(
  course: CourseDetailData | null,
  store: CourseStoreState,
  studentId: string,
) {
  const navigate = useNavigate();

  const resume = useMemo<CourseResume | null>(() => {
    if (!course) return null;
    const target = getCourseResumeTarget(store, studentId, course.id);
    const lesson = course.modules
      .flatMap((module) => module.lessons)
      .find((item) => item.id === target.lessonId);
    return {
      ...target,
      lessonTitle: lesson?.title,
      started: target.completed > 0,
    };
  }, [course, store, studentId]);

  const startLearning = useCallback(() => {
    if (!course) return;
    try {
      enrollActiveStudentInCourse(course.id);
    } catch {
      // Assigned courses without teacher access stay locked; the lesson guard handles it.
    }
    void navigate({
      to: "/student/courses/$courseId/lesson",
      params: { courseId: course.id },
      search: resume?.lessonId ? { lessonId: resume.lessonId } : {},
    });
  }, [course, navigate, resume]);

  return { resume, startLearning };
}
