import type { CourseDetail } from "@repo/contracts";
import {
  makeLocalized,
  pickLocalized,
  type Course,
  type ItemKind,
  type Lesson,
  type PublishStatus,
  type Quiz,
  type Unit,
} from "@/data/courses";
import { updateCourse } from "./api-courses";
import {
  coursePatchToRequest,
  reorderLessonsInUnit,
} from "./course-builder-patch";
import {
  addCourseLesson,
  addCourseUnit,
  deleteCourseLesson,
  deleteCourseUnit,
  reorderCourseUnitsApi,
  updateCourseLesson,
  updateCourseUnit,
} from "./api-courses-curriculum";
import { saveCourseQuiz } from "./api-courses-learning";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";
import type { CourseContentCopy } from "./course-content-strings";
import { itemsToApi } from "./course-item-adapter";
import type { TeacherCourseCopy } from "./course-strings";
import type { NewQuizInput } from "./quiz-create-form";

type RunMutation = {
  mutateAsync: <T>(task: () => Promise<T>) => Promise<T>;
};

export function createCourseBuilderActions(deps: {
  courseId: string;
  course: Course | null;
  units: Unit[];
  lessons: Lesson[];
  quizzes: Quiz[];
  pickerUnitId: string | null;
  copy: TeacherCourseCopy;
  content: CourseContentCopy;
  showToast: (message: string) => void;
  runMutation: RunMutation;
  quizzesRefetch: () => Promise<unknown>;
  setSelectedLessonId: (id: string | null) => void;
  setCreatingQuiz: (v: boolean) => void;
  setPickerUnitId: (id: string | null) => void;
}) {
  const extra = BUILDER_EXTRA_COPY;
  const {
    courseId,
    course,
    units,
    lessons,
    quizzes,
    pickerUnitId,
    copy,
    content,
    showToast,
    runMutation,
    quizzesRefetch,
    setSelectedLessonId,
    setCreatingQuiz,
    setPickerUnitId,
  } = deps;

  const patchCourse = (patch: Partial<Course>) => {
    if (!course) return;
    void runMutation.mutateAsync(() =>
      updateCourse(course.id, coursePatchToRequest(patch)),
    );
    showToast(copy.courseSavedToast);
  };

  const addUnit = () => {
    if (!course) return;
    void runMutation.mutateAsync(() =>
      addCourseUnit(course.id, { title: "New unit" }),
    );
    showToast(copy.sectionAddedToast);
  };

  const moveUnit = (unitId: string, delta: -1 | 1) => {
    const idx = units.findIndex((u) => u.id === unitId);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= units.length) return;
    const ids = units.map((u) => u.id);
    const [moved] = ids.splice(idx, 1);
    ids.splice(nextIdx, 0, moved!);
    void runMutation.mutateAsync(() =>
      reorderCourseUnitsApi(courseId, { unitIds: ids }),
    );
  };

  const addItem = (unitId: string, kind: ItemKind) => {
    if (!course) return;
    const title =
      kind === "lab"
        ? pickLocalized(makeLocalized(content.labHeading))
        : kind === "assignment"
          ? "New Assignment"
          : pickLocalized(makeLocalized(copy.defaultLectureTitle));
    void runMutation
      .mutateAsync(() => addCourseLesson(course.id, { unitId, title, kind }))
      .then((next: CourseDetail) => {
        const created = next.lessons
          .filter((l) => l.unitId === unitId)
          .sort((a, b) => b.order - a.order)[0];
        if (created) setSelectedLessonId(created.id);
      });
    setCreatingQuiz(false);
    setPickerUnitId(null);
    showToast(kind === "lab" ? content.labAdded : content.videoAdded);
  };

  const placeQuiz = (quizId: string) => {
    if (!course || !pickerUnitId) return;
    const quiz = quizzes.find((q) => q.id === quizId);
    void runMutation
      .mutateAsync(() =>
        addCourseLesson(course.id, {
          unitId: pickerUnitId,
          title: quiz?.title ?? "Quiz",
          kind: "quiz",
          quizId,
          dueAt: quiz?.dueAt ?? null,
        }),
      )
      .then((next: CourseDetail) => {
        const created = next.lessons.find(
          (l) => l.unitId === pickerUnitId && l.quizId === quizId,
        );
        if (created) setSelectedLessonId(created.id);
      });
    setCreatingQuiz(false);
    setPickerUnitId(null);
    showToast(content.quizPlaced);
  };

  const moveLesson = (lessonId: string, delta: -1 | 1) => {
    const lesson = lessons.find((l) => l.id === lessonId);
    if (!lesson) return;
    const unitLessons = lessons
      .filter((l) => l.unitId === lesson.unitId)
      .sort((a, b) => a.order - b.order);
    const idx = unitLessons.findIndex((l) => l.id === lessonId);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= unitLessons.length) return;
    const ids = unitLessons.map((l) => l.id);
    const [moved] = ids.splice(idx, 1);
    ids.splice(nextIdx, 0, moved!);
    void runMutation.mutateAsync(() => reorderLessonsInUnit(courseId, ids));
  };

  const moveLessonToOtherUnit = (lessonId: string, targetUnitId: string) => {
    const targetIds = lessons
      .filter((l) => l.unitId === targetUnitId && l.id !== lessonId)
      .sort((a, b) => a.order - b.order)
      .map((l) => l.id);
    const ordered = [...targetIds, lessonId];
    void runMutation.mutateAsync(async () => {
      await updateCourseLesson(courseId, lessonId, { unitId: targetUnitId });
      await reorderLessonsInUnit(courseId, ordered);
    });
    const targetUnit = units.find((u) => u.id === targetUnitId);
    if (targetUnit) {
      showToast(extra.movedAnnouncement(pickLocalized(targetUnit.title)));
    }
  };

  return {
    patchCourse,
    addUnit,
    moveUnit,
    addItem,
    placeQuiz,
    moveLesson,
    moveLessonToOtherUnit,
    createInlineQuiz: (input: NewQuizInput) => {
      void runMutation
        .mutateAsync(async () => {
          const quiz = await saveCourseQuiz({
            title: input.title,
            courseId: input.courseId,
            unitId: input.sectionId,
            subject: input.subject,
            grade: input.grade as Course["grade"],
            passMark: 1,
            retriesAllowed: "unlimited",
            dueAt: input.dueAt ?? null,
            status: input.status,
            questions: [
              {
                prompt: input.prompt,
                options: [...input.options],
                correctIndex: input.correctIndex,
                explanation: input.explanation,
                subject: input.subject,
                grade: input.grade as Course["grade"],
              },
            ],
          });
          await addCourseLesson(input.courseId, {
            unitId: input.sectionId,
            title: input.title,
            kind: "quiz",
            quizId: quiz.id,
            dueAt: input.dueAt ?? null,
          });
          await quizzesRefetch();
        })
        .then(() => {
          setCreatingQuiz(false);
          setPickerUnitId(null);
          showToast(content.quizCreated);
        });
    },
    saveLesson: (lesson: Lesson, silent = false) => {
      void runMutation.mutateAsync(() =>
        updateCourseLesson(courseId, lesson.id, {
          title: lesson.title,
          kind: lesson.kind,
          status: lesson.status,
          durationMin: lesson.durationMin ?? null,
          releaseAt: lesson.releaseAt ?? null,
          dueAt: lesson.dueAt ?? null,
          isFreePreview: lesson.isFreePreview,
          items: itemsToApi(lesson.items),
          quizId: lesson.quizId ?? null,
          unitId: lesson.unitId,
          order: lesson.order,
        }),
      );
      if (!silent) showToast(copy.lessonSavedToast);
    },
    reorderUnitLessons: (unitId: string, orderedIds: string[]) => {
      void runMutation.mutateAsync(() =>
        reorderLessonsInUnit(courseId, orderedIds),
      );
    },
    renameUnit: (unitId: string, titleText: string) => {
      void runMutation.mutateAsync(() =>
        updateCourseUnit(courseId, unitId, { title: titleText.trim() }),
      );
    },
    reorderUnits: (orderedIds: string[]) => {
      void runMutation.mutateAsync(() =>
        reorderCourseUnitsApi(courseId, { unitIds: orderedIds }),
      );
    },
    setUnitStatus: (
      unitId: string,
      status: PublishStatus,
      releaseAt?: string,
    ) => {
      void runMutation.mutateAsync(() =>
        updateCourseUnit(courseId, unitId, {
          status,
          releaseAt: releaseAt ?? null,
        }),
      );
    },
    deleteUnitWithUndo: (unitId: string) => {
      void runMutation.mutateAsync(() => deleteCourseUnit(courseId, unitId));
      setSelectedLessonId(null);
    },
    setLessonStatus: (
      lessonId: string,
      status: PublishStatus,
      releaseAt?: string,
    ) => {
      void runMutation.mutateAsync(() =>
        updateCourseLesson(courseId, lessonId, {
          status,
          releaseAt: releaseAt ?? null,
        }),
      );
    },
    deleteLessonWithUndo: (lessonId: string) => {
      void runMutation.mutateAsync(() =>
        deleteCourseLesson(courseId, lessonId),
      );
      setSelectedLessonId(null);
    },
  };
}
