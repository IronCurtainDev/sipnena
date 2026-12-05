import { useMemo } from "react";
import { useCoursesStore } from "@/data/courses";
import { buildApiCourseLessonBundle } from "@/features/student/course-detail-api-mapper";
import {
  useStudentCourse,
  useStudentEnrollments,
  useStudentProgress,
} from "@/features/student/use-student-courses";
import { buildStoreCourseLessonBundle } from "./store-lesson-builder";
import type { CourseLessonBundle } from "./course-lesson-model";

export function useLessonBundle(options: {
  courseId: string;
  teacherPreview?: boolean;
  includeDrafts?: boolean;
}) {
  const { store } = useCoursesStore();
  const isPreview = Boolean(options.teacherPreview);
  const apiCourse = useStudentCourse(isPreview ? undefined : options.courseId);
  const progress = useStudentProgress(isPreview ? null : options.courseId);
  const enrollments = useStudentEnrollments();

  const storeBundle = useMemo(
    () =>
      isPreview
        ? buildStoreCourseLessonBundle(store, options.courseId, {
            includeDrafts: options.includeDrafts ?? true,
          })
        : null,
    [isPreview, options.courseId, options.includeDrafts, store],
  );

  const apiBundle = useMemo((): CourseLessonBundle | null => {
    if (!apiCourse.data) return null;
    return buildApiCourseLessonBundle(
      apiCourse.data,
      progress.data?.data ?? [],
    );
  }, [apiCourse.data, progress.data?.data]);

  const enrolled = (enrollments.data?.data ?? []).some(
    (row) => row.courseId === options.courseId,
  );
  const hasAccess =
    isPreview || enrolled || apiCourse.data?.visibility === "public";

  return {
    bundle: isPreview ? storeBundle : apiBundle,
    hasAccess,
    isPending: !isPreview && (apiCourse.isPending || progress.isPending),
    isError: !isPreview && apiCourse.isError,
  };
}
