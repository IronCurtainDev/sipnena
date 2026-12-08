import { createRoute } from "@hono/zod-openapi";
import {
  courseIdParamsSchema,
  gradeSubmissionRequestSchema,
  opsListQuerySchema,
  progressListResponseSchema,
  submissionResponseSchema,
  submissionsListResponseSchema,
  teacherCourseStudentDetailResponseSchema,
  teacherCourseStudentsOverviewResponseSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import {
  gradeSubmission,
  listProgressForCourse,
  listSubmissionsForCourse,
} from "./courses.learning";
import {
  courseStudentParamsSchema,
  courseSubmissionParamsSchema,
} from "./courses.params";
import {
  courseSessionUserId,
  json,
  teacherCoursesOpenApi,
} from "./courses.route-shared";
import { getTeacherCourseStudentDetail } from "./courses.teacher-student-detail";
import { getTeacherCourseStudentsOverview } from "./courses.teacher-tracking";

export const teacherProgressRoutes = createRouter()
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/{id}/progress",
      operationId: "teacherListCourseProgress",
      middleware: [requirePermission("progress:list-own-course")] as const,
      request: { params: courseIdParamsSchema, query: opsListQuerySchema },
      responses: {
        200: {
          description: "Student progress for owned course",
          content: json(progressListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listProgressForCourse(
          c.env,
          courseSessionUserId(c),
          c.req.valid("param").id,
          c.req.valid("query"),
        ),
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/{id}/submissions",
      operationId: "teacherListCourseSubmissions",
      middleware: [requirePermission("submission:list-own-course")] as const,
      request: { params: courseIdParamsSchema, query: opsListQuerySchema },
      responses: {
        200: {
          description: "Submissions for owned course",
          content: json(submissionsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listSubmissionsForCourse(
          c.env,
          courseSessionUserId(c),
          c.req.valid("param").id,
          c.req.valid("query"),
        ),
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "patch",
      path: "/{id}/submissions/{submissionId}",
      operationId: "teacherGradeCourseSubmission",
      middleware: [requirePermission("submission:grade")] as const,
      request: {
        params: courseSubmissionParamsSchema,
        body: { required: true, content: json(gradeSubmissionRequestSchema) },
      },
      responses: {
        200: {
          description: "Graded submission",
          content: json(submissionResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await gradeSubmission(
            c.env,
            courseSessionUserId(c),
            c.req.valid("param").id,
            c.req.valid("param").submissionId,
            c.req.valid("json"),
          ),
        },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/{id}/students/overview",
      operationId: "teacherGetCourseStudentsOverview",
      middleware: [requirePermission("progress:list-own-course")] as const,
      request: { params: courseIdParamsSchema },
      responses: {
        200: {
          description:
            "Enrolled students with watch time, quiz, assignment, and activity metrics",
          content: json(teacherCourseStudentsOverviewResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await getTeacherCourseStudentsOverview(
            c.env,
            courseSessionUserId(c),
            c.req.valid("param").id,
          ),
        },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/{id}/students/{studentUserId}/detail",
      operationId: "teacherGetCourseStudentDetail",
      middleware: [requirePermission("progress:list-own-course")] as const,
      request: { params: courseStudentParamsSchema },
      responses: {
        200: {
          description: "Detailed student work dossier for a teacher's course",
          content: json(teacherCourseStudentDetailResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await getTeacherCourseStudentDetail(
            c.env,
            courseSessionUserId(c),
            c.req.valid("param").id,
            c.req.valid("param").studentUserId,
          ),
        },
        200,
      ),
  );
