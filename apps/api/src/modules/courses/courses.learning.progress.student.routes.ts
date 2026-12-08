import { createRoute, z } from "@hono/zod-openapi";
import {
  opsListQuerySchema,
  progressListResponseSchema,
  progressResponseSchema,
  studentProgressListQuerySchema,
  submissionResponseSchema,
  submissionsListResponseSchema,
  submitAssignmentRequestSchema,
  upsertProgressRequestSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import {
  listOwnSubmissions,
  listProgressForStudent,
  submitAssignment,
  upsertProgress,
} from "./courses.learning";
import {
  courseSessionUserId,
  json,
  studentCoursesOpenApi,
} from "./courses.route-shared";

const ownSubmissionsQuerySchema = opsListQuerySchema.extend({
  courseId: z.string().min(1).max(128).optional(),
});

export const studentProgressRoutes = createRouter()
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "get",
      path: "/progress",
      operationId: "studentListOwnProgress",
      middleware: [requirePermission("progress:list-own")] as const,
      request: { query: studentProgressListQuerySchema },
      responses: {
        200: {
          description: "Own lesson progress",
          content: json(progressListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listProgressForStudent(
          c.env,
          courseSessionUserId(c),
          c.req.valid("query"),
        ),
        200,
      ),
  )
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "post",
      path: "/progress",
      operationId: "studentUpsertCourseProgress",
      middleware: [requirePermission("progress:upsert-own")] as const,
      request: {
        body: { required: true, content: json(upsertProgressRequestSchema) },
      },
      responses: {
        200: {
          description: "Lesson progress",
          content: json(progressResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await upsertProgress(
            c.env,
            courseSessionUserId(c),
            c.req.valid("json"),
          ),
        },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "get",
      path: "/submissions",
      operationId: "studentListOwnSubmissions",
      middleware: [requirePermission("submission:list-own")] as const,
      request: { query: ownSubmissionsQuerySchema },
      responses: {
        200: {
          description: "Own assignment submissions",
          content: json(submissionsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listOwnSubmissions(
          c.env,
          courseSessionUserId(c),
          c.req.valid("query"),
        ),
        200,
      ),
  )
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "post",
      path: "/submissions",
      operationId: "studentSubmitCourseAssignment",
      middleware: [requirePermission("submission:create-own")] as const,
      request: {
        body: { required: true, content: json(submitAssignmentRequestSchema) },
      },
      responses: {
        201: {
          description: "Assignment submission",
          content: json(submissionResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) => {
      const body = c.req.valid("json");
      const studentUserId = courseSessionUserId(c);
      const data = await submitAssignment(c.env, studentUserId, body);
      await upsertProgress(c.env, studentUserId, {
        courseId: body.courseId,
        lessonId: body.lessonId,
        status: "completed",
      });
      return c.json({ data }, 201);
    },
  );
