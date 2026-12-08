import type {
  CourseAnnouncement,
  CourseAssignmentSubmission,
  CourseDoubt,
  CourseLiveSession,
  CourseProgress,
  CourseQuestion,
  CourseQuiz,
  CreateCourseAnnouncementRequest,
  CreateCourseLiveSessionRequest,
  GradeCourseSubmissionRequest,
  ReplyCourseDoubtRequest,
  SaveCourseQuizRequest,
  TeacherCourseStudentDetail,
  TeacherCourseStudentsOverview,
  UpdateCourseLiveSessionRequest,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { teacherKeys } from "./teacher-query-keys";

const base = "/api/v1/teacher/courses";

type Page = { cursor?: string | null; limit?: number };

function qs(page: Page = {}, extra?: Record<string, string | undefined>) {
  const query = new URLSearchParams({ limit: String(page.limit ?? 50) });
  if (page.cursor) query.set("cursor", page.cursor);
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      if (value) query.set(key, value);
    }
  }
  return query;
}

export type CourseQuizDetail = CourseQuiz & { questions: CourseQuestion[] };

export async function listCourseQuizzes(page: Page = {}) {
  return request<{
    data: CourseQuiz[];
    meta: { nextCursor: string | null };
  }>(`${base}/quizzes?${qs(page)}`);
}

export async function getCourseQuiz(quizId: string) {
  return (
    await request<{ data: CourseQuizDetail }>(
      `${base}/quizzes/${encodeURIComponent(quizId)}`,
    )
  ).data;
}

export async function saveCourseQuiz(input: SaveCourseQuizRequest) {
  const res = await request<{ data: CourseQuiz }>(`${base}/quizzes`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await queryClient.invalidateQueries({ queryKey: teacherKeys.quizzes() });
  return res.data;
}

export async function updateCourseQuiz(
  quizId: string,
  input: SaveCourseQuizRequest,
) {
  const res = await request<{ data: CourseQuiz }>(
    `${base}/quizzes/${encodeURIComponent(quizId)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: teacherKeys.quizzes() }),
    queryClient.invalidateQueries({ queryKey: teacherKeys.quiz(quizId) }),
  ]);
  return res.data;
}

export async function deleteCourseQuiz(quizId: string) {
  await request<undefined>(`${base}/quizzes/${encodeURIComponent(quizId)}`, {
    method: "DELETE",
  });
  await queryClient.invalidateQueries({ queryKey: teacherKeys.quizzes() });
}

export async function listCourseSubmissions(courseId: string, page: Page = {}) {
  return request<{
    data: CourseAssignmentSubmission[];
    meta: { nextCursor: string | null };
  }>(`${base}/${encodeURIComponent(courseId)}/submissions?${qs(page)}`);
}

export async function gradeCourseSubmission(
  courseId: string,
  submissionId: string,
  input: GradeCourseSubmissionRequest,
) {
  const res = await request<{ data: CourseAssignmentSubmission }>(
    `${base}/${encodeURIComponent(courseId)}/submissions/${encodeURIComponent(submissionId)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: teacherKeys.submissions(courseId),
    }),
    queryClient.invalidateQueries({
      queryKey: teacherKeys.studentsOverview(courseId),
    }),
    queryClient.invalidateQueries({
      queryKey: teacherKeys.course(courseId),
    }),
  ]);
  return res.data;
}

export async function listCourseProgress(courseId: string, page: Page = {}) {
  return request<{
    data: CourseProgress[];
    meta: { nextCursor: string | null };
  }>(`${base}/${encodeURIComponent(courseId)}/progress?${qs(page)}`);
}

export async function getCourseStudentsOverview(courseId: string) {
  return (
    await request<{ data: TeacherCourseStudentsOverview }>(
      `${base}/${encodeURIComponent(courseId)}/students/overview`,
    )
  ).data;
}

export async function getCourseStudentDetail(
  courseId: string,
  studentUserId: string,
) {
  return (
    await request<{ data: TeacherCourseStudentDetail }>(
      `${base}/${encodeURIComponent(courseId)}/students/${encodeURIComponent(studentUserId)}/detail`,
    )
  ).data;
}

export async function listCourseAnnouncements(
  courseId?: string | null,
  page: Page = {},
) {
  return request<{
    data: CourseAnnouncement[];
    meta: { nextCursor: string | null };
  }>(`${base}/announcements?${qs(page, { courseId: courseId ?? undefined })}`);
}

export async function createCourseAnnouncement(
  input: CreateCourseAnnouncementRequest,
) {
  const res = await request<{ data: CourseAnnouncement }>(
    `${base}/announcements`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await queryClient.invalidateQueries({
    queryKey: teacherKeys.announcements(input.courseId),
  });
  return res.data;
}

export async function listCourseLiveSessions(
  courseId?: string | null,
  page: Page = {},
) {
  return request<{
    data: CourseLiveSession[];
    meta: { nextCursor: string | null };
  }>(`${base}/live-sessions?${qs(page, { courseId: courseId ?? undefined })}`);
}

export async function createCourseLiveSession(
  input: CreateCourseLiveSessionRequest,
) {
  const res = await request<{ data: CourseLiveSession }>(
    `${base}/live-sessions`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await queryClient.invalidateQueries({
    queryKey: teacherKeys.liveSessions(input.courseId),
  });
  return res.data;
}

export async function updateCourseLiveSession(
  sessionId: string,
  input: UpdateCourseLiveSessionRequest,
) {
  const res = await request<{ data: CourseLiveSession }>(
    `${base}/live-sessions/${encodeURIComponent(sessionId)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  await queryClient.invalidateQueries({
    queryKey: teacherKeys.liveSessions(),
  });
  return res.data;
}

export async function deleteCourseLiveSession(sessionId: string) {
  await request<undefined>(
    `${base}/live-sessions/${encodeURIComponent(sessionId)}`,
    { method: "DELETE" },
  );
  await queryClient.invalidateQueries({
    queryKey: teacherKeys.liveSessions(),
  });
}

export async function listCourseDoubts(courseId: string, page: Page = {}) {
  return request<{
    data: CourseDoubt[];
    meta: { nextCursor: string | null };
  }>(`${base}/${encodeURIComponent(courseId)}/doubts?${qs(page)}`);
}

export async function replyCourseDoubt(
  courseId: string,
  doubtId: string,
  input: ReplyCourseDoubtRequest,
) {
  const res = await request<{ data: CourseDoubt }>(
    `${base}/${encodeURIComponent(courseId)}/doubts/${encodeURIComponent(doubtId)}/reply`,
    { method: "POST", body: JSON.stringify(input) },
  );
  await queryClient.invalidateQueries({
    queryKey: teacherKeys.doubts(courseId),
  });
  return res.data;
}
