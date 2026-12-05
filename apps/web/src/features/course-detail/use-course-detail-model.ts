import { useMemo, useState } from "react";
import { resolveActiveStudentId, useCoursesStore } from "@/data/courses";
import { mapApiCourseDetail } from "@/features/student/course-detail-api-mapper";
import {
  useStudentCourse,
  useStudentEnrollments,
} from "@/features/student/use-student-courses";
import { authClient } from "@/lib/auth/client";
import { buildCourseDetailFromStore } from "./course-detail-adapter";

export function useCourseDetailModel(options: {
  targetCourseId: string | undefined;
  teacherPreview?: boolean;
  includeDrafts?: boolean;
}) {
  const { store } = useCoursesStore();
  const { data: session } = authClient.useSession();
  const isPreview = Boolean(options.teacherPreview);
  const studentId =
    session?.user?.id ?? resolveActiveStudentId(store.activeStudentId);
  const apiCourse = useStudentCourse(
    isPreview ? undefined : options.targetCourseId,
  );
  const enrollments = useStudentEnrollments();
  const enrolled = (enrollments.data?.data ?? []).some(
    (row) => row.courseId === options.targetCourseId,
  );
  const [openModulesState, setOpenModulesState] = useState<{
    courseId: string;
    ids: string[];
  } | null>(null);

  const storeCourse = useMemo(
    () =>
      isPreview
        ? buildCourseDetailFromStore(store, options.targetCourseId, {
            includeDrafts: options.includeDrafts ?? true,
          })
        : null,
    [isPreview, options.includeDrafts, options.targetCourseId, store],
  );
  const apiBuilt = useMemo(() => {
    if (!apiCourse.data) return null;
    return mapApiCourseDetail(apiCourse.data, { enrolled });
  }, [apiCourse.data, enrolled]);
  const course = isPreview ? storeCourse : apiBuilt;
  const hasAccess =
    isPreview || (course !== null && (enrolled || Boolean(course.isPublic)));
  const openModuleIds =
    course && openModulesState?.courseId === course.id
      ? openModulesState.ids
      : course?.modules[0]
        ? [course.modules[0].id]
        : [];
  const allExpanded = course
    ? openModuleIds.length >= course.modules.length && course.modules.length > 0
    : false;
  const loading = !isPreview && apiCourse.isPending;
  const missing =
    !course &&
    (isPreview ||
      (!apiCourse.isPending && (apiCourse.isError || !apiCourse.data)));

  return {
    studentId,
    isPreview,
    course,
    hasAccess,
    openModuleIds,
    allExpanded,
    setOpenModulesState,
    loading,
    missing,
  };
}
