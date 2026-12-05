import { createRoute } from "@hono/zod-openapi";
import {
  accessRequestResponseSchema,
  createAccessRequestSchema,
  enrollmentResponseSchema,
  opsListQuerySchema,
  studentEnrollmentsListResponseSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import { createAccessRequest } from "./courses.access-requests";
import { listEnrollmentsForStudent, selfEnroll } from "./courses.enrollments";
import {
  courseSessionUserId,
  json,
  studentCoursesOpenApi,
} from "./courses.route-shared";

export const studentEnrollmentRoutes = createRouter()
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "get",
      path: "/enrollments",
      operationId: "studentListOwnEnrollments",
      middleware: [requirePermission("enrollment:list-own")] as const,
      request: { query: opsListQuerySchema },
      responses: {
        200: {
          description: "Own course enrollments",
          content: json(studentEnrollmentsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listEnrollmentsForStudent(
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
      path: "/enroll",
      operationId: "studentSelfEnrollCourse",
      middleware: [requirePermission("enrollment:create-self")] as const,
      request: {
        body: { required: true, content: json(createAccessRequestSchema) },
      },
      responses: {
        201: {
          description: "Self enrollment",
          content: json(enrollmentResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await selfEnroll(
            c.env,
            courseSessionUserId(c),
            c.req.valid("json").courseId,
          ),
        },
        201,
      ),
  )
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "post",
      path: "/access-requests",
      operationId: "studentCreateCourseAccessRequest",
      middleware: [requirePermission("access-request:create")] as const,
      request: {
        body: { required: true, content: json(createAccessRequestSchema) },
      },
      responses: {
        201: {
          description: "Access request created",
          content: json(accessRequestResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await createAccessRequest(
            c.env,
            courseSessionUserId(c),
            c.req.valid("json"),
          ),
        },
        201,
      ),
  );
