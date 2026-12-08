import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Lesson, Quiz, Unit } from "@/data/courses";
import { getCourse } from "./api-courses";
import { listCourseQuizzes } from "./api-courses-learning";
import { createCourseBuilderActions } from "./course-builder-actions";
import type { CourseContentCopy } from "./course-content-strings";
import {
  detailToCourse,
  detailToLessons,
  detailToUnits,
  statusCounts,
} from "./course-detail-mapper";
import type { TeacherCourseCopy } from "./course-strings";
import { quizFromApi } from "./quiz-api-mapper";
import { teacherKeys } from "./teacher-query-keys";

export type SaveIndicator = "saved" | "saving" | "dirty";

export function useCourseBuilder(
  courseId: string,
  copy: TeacherCourseCopy,
  content: CourseContentCopy,
  showToast: (message: string) => void,
) {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [pickerUnitId, setPickerUnitId] = useState<string | null>(null);
  const [creatingQuiz, setCreatingQuiz] = useState(false);
  const [saveState, setSaveState] = useState<SaveIndicator>("saved");

  const courseQuery = useQuery({
    queryKey: teacherKeys.course(courseId),
    queryFn: () => getCourse(courseId),
  });
  const quizzesQuery = useQuery({
    queryKey: teacherKeys.quizzes(),
    queryFn: () => listCourseQuizzes({ limit: 100 }),
  });

  const detail = courseQuery.data;
  const course = detail ? detailToCourse(detail) : null;
  const units: Unit[] = detail ? detailToUnits(detail) : [];
  const lessons: Lesson[] = detail ? detailToLessons(detail) : [];
  const counts = statusCounts(lessons);
  const quizzes: Quiz[] = (quizzesQuery.data?.data ?? []).map(quizFromApi);

  const firstLessonId = units.flatMap((u) =>
    lessons.filter((l) => l.unitId === u.id).sort((a, b) => a.order - b.order),
  )[0]?.id;

  const activeLessonId =
    selectedLessonId && lessons.some((l) => l.id === selectedLessonId)
      ? selectedLessonId
      : pickerUnitId
        ? null
        : (firstLessonId ?? null);

  const selectedLesson = lessons.find((l) => l.id === activeLessonId) ?? null;
  const selectedQuiz: Quiz | null =
    (selectedLesson?.quizId
      ? quizzes.find((q) => q.id === selectedLesson.quizId)
      : null) ?? null;

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (saveState !== "saved") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveState]);

  const runMutation = useMutation({
    mutationFn: async (task: () => Promise<unknown>) => {
      setSaveState("saving");
      const result = await task();
      await courseQuery.refetch();
      setSaveState("saved");
      return result;
    },
  });

  const actions = createCourseBuilderActions({
    courseId,
    course,
    units,
    lessons,
    quizzes,
    pickerUnitId,
    copy,
    content,
    showToast,
    runMutation: {
      mutateAsync: <T>(task: () => Promise<T>) =>
        runMutation.mutateAsync(task) as Promise<T>,
    },
    quizzesRefetch: () => quizzesQuery.refetch(),
    setSelectedLessonId,
    setCreatingQuiz,
    setPickerUnitId,
  });

  return {
    isLoading: courseQuery.isLoading,
    refetchCourse: () =>
      Promise.all([courseQuery.refetch(), quizzesQuery.refetch()]),
    store: { quizzes },
    course,
    units,
    lessons,
    counts,
    activeLessonId,
    selectedLesson,
    selectedQuiz,
    quizzes,
    pickerUnitId,
    creatingQuiz,
    undoVisible: false,
    saveState,
    setSaveState,
    triggerUndo: () => undefined,
    ...actions,
    duplicateUnit: () => showToast("Duplicate unit is not available yet."),
    duplicateLesson: () => showToast("Duplicate lesson is not available yet."),
    selectLesson: (lessonId: string) => {
      setCreatingQuiz(false);
      setPickerUnitId(null);
      setSelectedLessonId(lessonId);
    },
    clearSelection: () => {
      setCreatingQuiz(false);
      setPickerUnitId(null);
      setSelectedLessonId(null);
    },
    openQuizPicker: (unitId: string) => {
      setCreatingQuiz(false);
      setPickerUnitId(unitId);
      setSelectedLessonId(null);
    },
    startCreateQuiz: () => setCreatingQuiz(true),
    cancelCreateQuiz: () => setCreatingQuiz(false),
  };
}
