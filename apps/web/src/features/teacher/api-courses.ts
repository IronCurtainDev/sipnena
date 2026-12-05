import type {
  Course,
  CourseDetail,
  CreateCourseRequest,
  DuplicateCourseRequest,
  UpdateCourseRequest,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { teacherKeys } from "./teacher-query-keys";

const base = "/api/v1/teacher/courses";

export type CourseListFilters = {
  search?: string;
  status?: "all" | "draft" | "scheduled" | "published";
  cursor?: string | null;
  limit?: number;
};

function refreshCourses(courseId?: string) {
  const tasks = [queryClient.invalidateQueries({ queryKey: teacherKeys.all })];
  if (courseId) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: teacherKeys.course(courseId),
      }),
    );
  }
  return Promise.all(tasks);
}

export async function listOwnCourses(filters: CourseListFilters = {}) {
  const query = new URLSearchParams({
    limit: String(filters.limit ?? 50),
  });
  if (filters.search?.trim()) query.set("search", filters.search.trim());
  if (filters.status && filters.status !== "all") {
    query.set("status", filters.status);
  }
  if (filters.cursor) query.set("cursor", filters.cursor);
  return request<{
    data: Course[];
    meta: { nextCursor: string | null };
  }>(`${base}?${query}`);
}

export async function getCourse(courseId: string) {
  return (
    await request<{ data: CourseDetail }>(
      `${base}/${encodeURIComponent(courseId)}`,
    )
  ).data;
}

export async function createCourse(input: CreateCourseRequest) {
  const res = await request<{ data: CourseDetail }>(base, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await refreshCourses();
  return res.data;
}

export async function updateCourse(
  courseId: string,
  input: UpdateCourseRequest,
) {
  const res = await request<{ data: CourseDetail }>(
    `${base}/${encodeURIComponent(courseId)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  await refreshCourses(courseId);
  return res.data;
}

export async function deleteCourse(courseId: string) {
  await request<undefined>(`${base}/${encodeURIComponent(courseId)}`, {
    method: "DELETE",
  });
  await refreshCourses();
}

export async function duplicateCourseApi(
  courseId: string,
  input: DuplicateCourseRequest = {},
) {
  const res = await request<{ data: CourseDetail }>(
    `${base}/${encodeURIComponent(courseId)}/duplicate`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await refreshCourses();
  return res.data;
}
