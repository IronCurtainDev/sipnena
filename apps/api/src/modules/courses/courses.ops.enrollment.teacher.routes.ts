import { createRoute, z } from "@hono/zod-openapi";
import {
  accessRequestResponseSchema,
  accessRequestsListResponseSchema,
  courseIdParamsSchema,
  decideAccessRequestSchema,
  enrollmentResponseSchema,
  enrollmentsListResponseSchema,
  grantEnrollmentRequestSchema,
  opsListQuerySchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import {
  decideAccessRequest,
  listAccessRequests,
} from "./courses.access-requests";
import {
  grantEnrollment,
  listEnrollmentsForCourse,
  revokeEnrollment,
} from "./courses.enrollments";
import {
  courseAccessRequestIdParamsSchema,
  courseEnrollmentParamsSchema,
} from "./courses.params";
import {
  courseSessionUserId,
  json,
  teacherCoursesOpenApi,
} from "./courses.route-shared";

const decideAccessBodySchema = decideAccessRequestSchema.extend({
  courseId: z.string().min(1).max(128),
});

export const teacherEnrollmentRoutes = createRouter()
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/{id}/enrollments",
      operationId: "teacherListCourseEnrollments",
      middleware: [requirePermission("enrollment:list-own-course")] as const,
      request: { params: courseIdParamsSchema, query: opsListQuerySchema },
      responses: {
        200: {
          description: "Enrollments for an owned course",
          content: json(enrollmentsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listEnrollmentsForCourse(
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
      method: "post",
      path: "/{id}/enrollments",
      operationId: "teacherGrantCourseEnrollment",
      middleware: [requirePermission("enrollment:grant")] as const,
      request: {
        params: courseIdParamsSchema,
        body: { required: true, content: json(grantEnrollmentRequestSchema) },
      },
      responses: {
        201: {
          description: "Enrollment granted",
          content: json(enrollmentResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await grantEnrollment(
            c.env,
            courseSessionUserId(c),
            c.req.valid("param").id,
            c.req.valid("json").studentUserId,
          ),
        },
        201,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "delete",
      path: "/{id}/enrollments/{enrollmentId}",
      operationId: "teacherRevokeCourseEnrollment",
      middleware: [requirePermission("enrollment:revoke")] as const,
      request: { params: courseEnrollmentParamsSchema },
      responses: {
        204: { description: "Enrollment revoked" },
        ...errorResponses,
      },
    }),
    async (c) => {
      await revokeEnrollment(
        c.env,
        courseSessionUserId(c),
        c.req.valid("param").id,
        c.req.valid("param").enrollmentId,
      );
      return c.body(null, 204);
    },
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/{id}/access-requests",
      operationId: "teacherListCourseAccessRequests",
      middleware: [
        requirePermission("access-request:list-own-course"),
      ] as const,
      request: { params: courseIdParamsSchema, query: opsListQuerySchema },
      responses: {
        200: {
          description: "Access requests for owned course",
          content: json(accessRequestsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listAccessRequests(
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
      method: "post",
      path: "/access-requests/{requestId}/decide",
      operationId: "teacherDecideCourseAccessRequest",
      middleware: [requirePermission("access-request:decide")] as const,
      request: {
        params: courseAccessRequestIdParamsSchema,
        body: { required: true, content: json(decideAccessBodySchema) },
      },
      responses: {
        200: {
          description: "Updated access request",
          content: json(accessRequestResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) => {
      const body = c.req.valid("json");
      return c.json(
        {
          data: await decideAccessRequest(
            c.env,
            courseSessionUserId(c),
            body.courseId,
            c.req.valid("param").requestId,
            { decision: body.decision },
          ),
        },
        200,
      );
    },
  );
