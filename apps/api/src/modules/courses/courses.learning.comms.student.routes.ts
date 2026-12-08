import { createRoute, z } from "@hono/zod-openapi";
import {
  announcementsListResponseSchema,
  createDoubtRequestSchema,
  doubtResponseSchema,
  doubtsListResponseSchema,
  liveSessionsListResponseSchema,
  opsListQuerySchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import {
  createDoubt,
  listAnnouncementsForStudent,
  listDoubtsForStudent,
  upvoteDoubt,
} from "./courses.comms";
import { listLiveSessionsForStudent } from "./courses.live-sessions-student";
import { courseDoubtUpvoteParamsSchema } from "./courses.params";
import {
  courseSessionUserId,
  json,
  studentCoursesOpenApi,
} from "./courses.route-shared";

const courseFilterQuerySchema = opsListQuerySchema.extend({
  courseId: z.string().min(1).max(128).optional(),
});

export const studentCommsRoutes = createRouter()
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "get",
      path: "/announcements",
      operationId: "studentListCourseAnnouncements",
      middleware: [requirePermission("announcement:list")] as const,
      request: { query: courseFilterQuerySchema },
      responses: {
        200: {
          description: "Course announcements for enrolled courses",
          content: json(announcementsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listAnnouncementsForStudent(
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
      method: "get",
      path: "/live-sessions",
      operationId: "studentListCourseLiveSessions",
      middleware: [requirePermission("live-session:list")] as const,
      request: { query: courseFilterQuerySchema },
      responses: {
        200: {
          description: "Live sessions for enrolled courses",
          content: json(liveSessionsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listLiveSessionsForStudent(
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
      method: "get",
      path: "/doubts",
      operationId: "studentListCourseDoubts",
      middleware: [requirePermission("doubt:list")] as const,
      request: { query: courseFilterQuerySchema },
      responses: {
        200: {
          description: "Course doubts for enrolled courses",
          content: json(doubtsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listDoubtsForStudent(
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
      path: "/doubts",
      operationId: "studentCreateCourseDoubt",
      middleware: [requirePermission("doubt:create")] as const,
      request: {
        body: { required: true, content: json(createDoubtRequestSchema) },
      },
      responses: {
        201: {
          description: "Doubt posted",
          content: json(doubtResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await createDoubt(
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
      ...studentCoursesOpenApi,
      method: "post",
      path: "/doubts/{doubtId}/upvote",
      operationId: "studentUpvoteCourseDoubt",
      middleware: [requirePermission("doubt:upvote")] as const,
      request: { params: courseDoubtUpvoteParamsSchema },
      responses: {
        200: {
          description: "Updated doubt",
          content: json(doubtResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        { data: await upvoteDoubt(c.env, c.req.valid("param").doubtId) },
        200,
      ),
  );
