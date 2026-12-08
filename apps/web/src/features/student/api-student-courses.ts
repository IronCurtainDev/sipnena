import type {
  CourseAccessRequest,
  CourseAnnouncement,
  CourseAssignmentSubmission,
  CourseCatalogItem,
  CourseDetail,
  CourseDoubt,
  CourseEnrollment,
  CourseLiveSession,
  CourseProgress,
  StudentEnrollmentItem,
  WatchRange,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { studentKeys } from "./student-query-keys";

const base = "/api/v1/student/courses";

export type StudentCatalogFilters = {
  search?: string;
  grade?: number;
  medium?: string;
  subject?: string;
  cursor?: string | null;
  limit?: number;
};

function refreshStudent(courseId?: string) {
  const tasks = [queryClient.invalidateQueries({ queryKey: studentKeys.all })];
  if (courseId) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: studentKeys.course(courseId),
      }),
    );
  }
  return Promise.all(tasks);
}

export async function listStudentCatalog(filters: StudentCatalogFilters = {}) {
  const query = new URLSearchParams({
    limit: String(filters.limit ?? 50),
  });
  if (filters.search?.trim()) query.set("search", filters.search.trim());
  if (filters.grade !== undefined) query.set("grade", String(filters.grade));
  if (filters.medium) query.set("medium", filters.medium);
  if (filters.subject) query.set("subject", filters.subject);
  if (filters.cursor) query.set("cursor", filters.cursor);
  return request<{
    data: CourseCatalogItem[];
    meta: { nextCursor: string | null };
  }>(`${base}/catalog?${query}`);
}

export async function listStudentEnrollments(
  page: {
    cursor?: string | null;
    limit?: number;
  } = {},
) {
  const query = new URLSearchParams({ limit: String(page.limit ?? 50) });
  if (page.cursor) query.set("cursor", page.cursor);
  return request<{
    data: StudentEnrollmentItem[];
    meta: { nextCursor: string | null };
  }>(`${base}/enrollments?${query}`);
}

export async function getStudentCourse(courseId: string) {
  return (
    await request<{ data: CourseDetail }>(
      `${base}/${encodeURIComponent(courseId)}`,
    )
  ).data;
}

export async function selfEnrollStudent(courseId: string) {
  const res = await request<{ data: CourseEnrollment }>(`${base}/enroll`, {
    method: "POST",
    body: JSON.stringify({ courseId }),
  });
  await refreshStudent(courseId);
  return res.data;
}

export async function createStudentAccessRequest(courseId: string) {
  const res = await request<{ data: CourseAccessRequest }>(
    `${base}/access-requests`,
    { method: "POST", body: JSON.stringify({ courseId }) },
  );
  await refreshStudent(courseId);
  return res.data;
}

export async function listStudentLiveSessions(
  filters: {
    courseId?: string;
    cursor?: string | null;
    limit?: number;
  } = {},
) {
  const query = new URLSearchParams({ limit: String(filters.limit ?? 50) });
  if (filters.courseId) query.set("courseId", filters.courseId);
  if (filters.cursor) query.set("cursor", filters.cursor);
  return request<{
    data: CourseLiveSession[];
    meta: { nextCursor: string | null };
  }>(`${base}/live-sessions?${query}`);
}

export async function listStudentProgress(
  filters: {
    courseId?: string;
    cursor?: string | null;
    limit?: number;
  } = {},
) {
  const query = new URLSearchParams({ limit: String(filters.limit ?? 50) });
  if (filters.courseId) query.set("courseId", filters.courseId);
  if (filters.cursor) query.set("cursor", filters.cursor);
  return request<{
    data: CourseProgress[];
    meta: { nextCursor: string | null };
  }>(`${base}/progress?${query}`);
}

export async function upsertStudentProgress(
  input: {
    courseId: string;
    lessonId: string;
    status: "not-started" | "in-progress" | "completed";
    watchedSec?: number;
    lastPositionSec?: number;
    watchedDeltaSec?: number;
    durationSec?: number;
    watchedRanges?: WatchRange[];
    markOpened?: boolean;
    allowStatusReset?: boolean;
    studentNotes?: string | null;
    quizAttempt?: Record<string, unknown>;
  },
  options?: { keepalive?: boolean; skipRefresh?: boolean },
) {
  const res = await request<{ data: CourseProgress }>(`${base}/progress`, {
    method: "POST",
    body: JSON.stringify(input),
    keepalive: options?.keepalive,
  });
  if (!options?.skipRefresh) {
    await refreshStudent(input.courseId);
  }
  return res.data;
}

export async function listStudentAnnouncements(
  filters: {
    courseId?: string;
    cursor?: string | null;
    limit?: number;
  } = {},
) {
  const query = new URLSearchParams({ limit: String(filters.limit ?? 20) });
  if (filters.courseId) query.set("courseId", filters.courseId);
  if (filters.cursor) query.set("cursor", filters.cursor);
  return request<{
    data: CourseAnnouncement[];
    meta: { nextCursor: string | null };
  }>(`${base}/announcements?${query}`);
}

export async function listStudentDoubts(
  filters: {
    courseId?: string;
    cursor?: string | null;
    limit?: number;
  } = {},
) {
  const query = new URLSearchParams({ limit: String(filters.limit ?? 50) });
  if (filters.courseId) query.set("courseId", filters.courseId);
  if (filters.cursor) query.set("cursor", filters.cursor);
  return request<{
    data: CourseDoubt[];
    meta: { nextCursor: string | null };
  }>(`${base}/doubts?${query}`);
}

export async function createStudentDoubt(input: {
  courseId: string;
  body: string;
}) {
  const res = await request<{ data: CourseDoubt }>(`${base}/doubts`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await queryClient.invalidateQueries({ queryKey: studentKeys.doubts() });
  return res.data;
}

export async function upvoteStudentDoubt(doubtId: string) {
  const res = await request<{ data: CourseDoubt }>(
    `${base}/doubts/${encodeURIComponent(doubtId)}/upvote`,
    { method: "POST", body: "{}" },
  );
  await queryClient.invalidateQueries({ queryKey: studentKeys.doubts() });
  return res.data;
}

export async function listStudentSubmissions(
  filters: {
    courseId?: string;
    cursor?: string | null;
    limit?: number;
  } = {},
) {
  const query = new URLSearchParams({ limit: String(filters.limit ?? 50) });
  if (filters.courseId) query.set("courseId", filters.courseId);
  if (filters.cursor) query.set("cursor", filters.cursor);
  return request<{
    data: CourseAssignmentSubmission[];
    meta: { nextCursor: string | null };
  }>(`${base}/submissions?${query}`);
}

export async function submitStudentAssignment(input: {
  courseId: string;
  lessonId: string;
  text?: string;
  fileId?: string | null;
  photoLabel?: string | null;
  maxScore?: number;
}) {
  const res = await request<{ data: CourseAssignmentSubmission }>(
    `${base}/submissions`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await refreshStudent(input.courseId);
  await queryClient.invalidateQueries({
    queryKey: studentKeys.submissions(),
  });
  return res.data;
}
