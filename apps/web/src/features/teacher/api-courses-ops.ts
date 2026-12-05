import type {
  AssignCourseToClassesRequest,
  CourseAccessRequest,
  CourseClass,
  CourseEnrollment,
  CreateCourseClassRequest,
  DecideCourseAccessRequest,
  GrantCourseEnrollmentRequest,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { teacherKeys } from "./teacher-query-keys";

const base = "/api/v1/teacher/courses";

type Page = { cursor?: string | null; limit?: number };

function qs(page: Page = {}) {
  const query = new URLSearchParams({ limit: String(page.limit ?? 50) });
  if (page.cursor) query.set("cursor", page.cursor);
  return query;
}

export async function listCourseEnrollments(courseId: string, page: Page = {}) {
  return request<{
    data: CourseEnrollment[];
    meta: { nextCursor: string | null };
  }>(`${base}/${encodeURIComponent(courseId)}/enrollments?${qs(page)}`);
}

export async function grantCourseEnrollment(
  courseId: string,
  input: GrantCourseEnrollmentRequest,
) {
  const res = await request<{ data: CourseEnrollment }>(
    `${base}/${encodeURIComponent(courseId)}/enrollments`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await queryClient.invalidateQueries({
    queryKey: teacherKeys.enrollments(courseId),
  });
  return res.data;
}

export async function revokeCourseEnrollment(
  courseId: string,
  enrollmentId: string,
) {
  await request<undefined>(
    `${base}/${encodeURIComponent(courseId)}/enrollments/${encodeURIComponent(enrollmentId)}`,
    { method: "DELETE" },
  );
  await queryClient.invalidateQueries({
    queryKey: teacherKeys.enrollments(courseId),
  });
}

export async function listCourseAccessRequests(
  courseId: string,
  page: Page = {},
) {
  return request<{
    data: CourseAccessRequest[];
    meta: { nextCursor: string | null };
  }>(`${base}/${encodeURIComponent(courseId)}/access-requests?${qs(page)}`);
}

export async function decideCourseAccessRequest(
  requestId: string,
  input: DecideCourseAccessRequest & { courseId: string },
) {
  const res = await request<{ data: CourseAccessRequest }>(
    `${base}/access-requests/${encodeURIComponent(requestId)}/decide`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: teacherKeys.accessRequests(input.courseId),
    }),
    queryClient.invalidateQueries({
      queryKey: teacherKeys.enrollments(input.courseId),
    }),
  ]);
  return res.data;
}

export async function listCourseClasses(page: Page = {}) {
  return request<{
    data: CourseClass[];
    meta: { nextCursor: string | null };
  }>(`${base}/classes?${qs(page)}`);
}

export async function createCourseClass(input: CreateCourseClassRequest) {
  const res = await request<{ data: CourseClass }>(`${base}/classes`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await queryClient.invalidateQueries({ queryKey: teacherKeys.classes() });
  return res.data;
}

export async function assignCourseToClasses(
  courseId: string,
  input: AssignCourseToClassesRequest,
) {
  await request<undefined>(
    `${base}/${encodeURIComponent(courseId)}/assign-classes`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: teacherKeys.enrollments(courseId),
    }),
    queryClient.invalidateQueries({ queryKey: teacherKeys.classes() }),
  ]);
}
