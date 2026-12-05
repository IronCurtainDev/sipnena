import { createRoute, z } from "@hono/zod-openapi";
import {
  announcementResponseSchema,
  courseIdParamsSchema,
  createAnnouncementRequestSchema,
  createLiveSessionRequestSchema,
  doubtResponseSchema,
  doubtsListResponseSchema,
  liveSessionResponseSchema,
  liveSessionsListResponseSchema,
  opsListQuerySchema,
  replyDoubtRequestSchema,
  updateLiveSessionRequestSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import {
  createAnnouncement,
  createLiveSession,
  deleteLiveSession,
  listDoubts,
  listLiveSessions,
  replyDoubt,
  updateLiveSession,
} from "./courses.comms";
import {
  courseDoubtIdParamsSchema,
  courseLiveSessionIdParamsSchema,
} from "./courses.params";
import {
  courseSessionUserId,
  json,
  teacherCoursesOpenApi,
} from "./courses.route-shared";

const courseFilterQuerySchema = opsListQuerySchema.extend({
  courseId: z.string().min(1).max(128).optional(),
});

export const teacherCommsRoutes = createRouter()
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "post",
      path: "/announcements",
      operationId: "teacherCreateCourseAnnouncement",
      middleware: [requirePermission("announcement:create-own")] as const,
      request: {
        body: {
          required: true,
          content: json(createAnnouncementRequestSchema),
        },
      },
      responses: {
        201: {
          description: "Announcement posted",
          content: json(announcementResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await createAnnouncement(
            c.env,
            courseSessionUserId(c),
            c.req.valid("json"),
          ),
        },
        201,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "post",
      path: "/live-sessions",
      operationId: "teacherCreateCourseLiveSession",
      middleware: [requirePermission("live-session:create-own")] as const,
      request: {
        body: { required: true, content: json(createLiveSessionRequestSchema) },
      },
      responses: {
        201: {
          description: "Live session scheduled",
          content: json(liveSessionResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await createLiveSession(
            c.env,
            courseSessionUserId(c),
            c.req.valid("json"),
          ),
        },
        201,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/live-sessions",
      operationId: "teacherListCourseLiveSessions",
      middleware: [requirePermission("live-session:list")] as const,
      request: { query: courseFilterQuerySchema },
      responses: {
        200: {
          description: "Live sessions",
          content: json(liveSessionsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listLiveSessions(
          c.env,
          courseSessionUserId(c),
          c.req.valid("query"),
        ),
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "patch",
      path: "/live-sessions/{sessionId}",
      operationId: "teacherUpdateCourseLiveSession",
      middleware: [requirePermission("live-session:update-own")] as const,
      request: {
        params: courseLiveSessionIdParamsSchema,
        body: { required: true, content: json(updateLiveSessionRequestSchema) },
      },
      responses: {
        200: {
          description: "Updated live session",
          content: json(liveSessionResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await updateLiveSession(
            c.env,
            courseSessionUserId(c),
            c.req.valid("param").sessionId,
            c.req.valid("json"),
          ),
        },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "delete",
      path: "/live-sessions/{sessionId}",
      operationId: "teacherDeleteCourseLiveSession",
      middleware: [requirePermission("live-session:delete-own")] as const,
      request: { params: courseLiveSessionIdParamsSchema },
      responses: {
        204: { description: "Live session deleted" },
        ...errorResponses,
      },
    }),
    async (c) => {
      await deleteLiveSession(
        c.env,
        courseSessionUserId(c),
        c.req.valid("param").sessionId,
      );
      return c.body(null, 204);
    },
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/{id}/doubts",
      operationId: "teacherListCourseDoubts",
      middleware: [requirePermission("doubt:list")] as const,
      request: { params: courseIdParamsSchema, query: opsListQuerySchema },
      responses: {
        200: {
          description: "Course doubts",
          content: json(doubtsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listDoubts(c.env, c.req.valid("param").id, c.req.valid("query")),
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "post",
      path: "/{id}/doubts/{doubtId}/reply",
      operationId: "teacherReplyCourseDoubt",
      middleware: [requirePermission("doubt:reply-own-course")] as const,
      request: {
        params: courseDoubtIdParamsSchema,
        body: { required: true, content: json(replyDoubtRequestSchema) },
      },
      responses: {
        200: {
          description: "Doubt with teacher reply",
          content: json(doubtResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await replyDoubt(
            c.env,
            courseSessionUserId(c),
            c.req.valid("param").id,
            c.req.valid("param").doubtId,
            c.req.valid("json"),
          ),
        },
        200,
      ),
  );
