import type {
  CourseDetail,
  CreateCourseLessonRequest,
  CreateCourseUnitRequest,
  ReorderCourseUnitsRequest,
  UpdateCourseLessonRequest,
  UpdateCourseUnitRequest,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { teacherKeys } from "./teacher-query-keys";

const base = "/api/v1/teacher/courses";

async function refreshCourse(courseId: string) {
  await queryClient.invalidateQueries({
    queryKey: teacherKeys.course(courseId),
  });
  await queryClient.invalidateQueries({ queryKey: teacherKeys.courses() });
}

export async function addCourseUnit(
  courseId: string,
  input: CreateCourseUnitRequest,
) {
  const res = await request<{ data: CourseDetail }>(
    `${base}/${encodeURIComponent(courseId)}/units`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await refreshCourse(courseId);
  return res.data;
}

export async function updateCourseUnit(
  courseId: string,
  unitId: string,
  input: UpdateCourseUnitRequest,
) {
  const res = await request<{ data: CourseDetail }>(
    `${base}/${encodeURIComponent(courseId)}/units/${encodeURIComponent(unitId)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  await refreshCourse(courseId);
  return res.data;
}

export async function reorderCourseUnitsApi(
  courseId: string,
  input: ReorderCourseUnitsRequest,
) {
  const res = await request<{ data: CourseDetail }>(
    `${base}/${encodeURIComponent(courseId)}/units/reorder`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await refreshCourse(courseId);
  return res.data;
}

export async function deleteCourseUnit(courseId: string, unitId: string) {
  await request<undefined>(
    `${base}/${encodeURIComponent(courseId)}/units/${encodeURIComponent(unitId)}`,
    { method: "DELETE" },
  );
  await refreshCourse(courseId);
}

export async function addCourseLesson(
  courseId: string,
  input: CreateCourseLessonRequest,
) {
  const res = await request<{ data: CourseDetail }>(
    `${base}/${encodeURIComponent(courseId)}/lessons`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await refreshCourse(courseId);
  return res.data;
}

export async function updateCourseLesson(
  courseId: string,
  lessonId: string,
  input: UpdateCourseLessonRequest,
) {
  const res = await request<{ data: CourseDetail }>(
    `${base}/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  await refreshCourse(courseId);
  return res.data;
}

export async function deleteCourseLesson(courseId: string, lessonId: string) {
  await request<undefined>(
    `${base}/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}`,
    { method: "DELETE" },
  );
  await refreshCourse(courseId);
}
