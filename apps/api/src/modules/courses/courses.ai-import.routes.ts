import { createRoute } from "@hono/zod-openapi";
import {
  courseIdParamsSchema,
  importDayPackRequestSchema,
  importDayPackResponseSchema,
} from "@repo/contracts";
import { createMiddleware } from "hono/factory";
import { clientIp, enforceRateLimit } from "../../lib/rate-limit";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import type { AppEnv } from "../../types/context";
import { importDayPack } from "./courses.ai-import";
import {
  courseSessionUser,
  json,
  teacherCoursesOpenApi,
} from "./courses.route-shared";

const aiImportLimit = createMiddleware<AppEnv>(async (c, next) => {
  const userId = c.get("session").user.id;
  await enforceRateLimit(
    c.env.COURSE_AI_RATE_LIMITER,
    `course-ai:${userId}:${clientIp(c.req.raw, c.env)}`,
    c.env,
  );
  await next();
});

const importDayPackRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "post",
  path: "/{id}/import-day-pack",
  operationId: "teacherImportDayPack",
  middleware: [
    requirePermission("course:update-own", "quiz:create-own"),
    aiImportLimit,
  ] as const,
  request: {
    params: courseIdParamsSchema,
    body: { required: true, content: json(importDayPackRequestSchema) },
  },
  responses: {
    201: {
      description: "Draft day unit created from AI pack import",
      content: json(importDayPackResponseSchema),
    },
    ...errorResponses,
  },
});

export const coursesAiImportRoutes = createRouter().openapi(
  importDayPackRoute,
  async (c) => {
    const result = await importDayPack(
      c.env,
      courseSessionUser(c).id,
      c.req.valid("param").id,
      c.req.valid("json"),
    );
    return c.json({ data: result }, 201);
  },
);
