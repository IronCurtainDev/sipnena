import { createRoute } from "@hono/zod-openapi";
import {
  aiyoJoinCodeParamsSchema,
  aiyoLiveResultsResponseSchema,
  aiyoLiveSessionResponseSchema,
  aiyoSessionIdParamsSchema,
  createAiyoSessionRequestSchema,
} from "@repo/contracts";
import { createMiddleware } from "hono/factory";
import { enforceRateLimit } from "../../lib/rate-limit";
import { requirePermission } from "../../middleware/auth.middleware";
import {
  createRouter,
  errorResponses,
  privateSecurity,
} from "../../openapi/router";
import type { AppEnv } from "../../types/context";
import { endLiveSession } from "./aiyoquiz.live-status";
import {
  findOwnedSession,
  listSessionResults,
  publicSession,
} from "./aiyoquiz.queries";
import { getLobbyByCode, startLiveSession } from "./aiyoquiz.service";

const sessionLimit = createMiddleware<AppEnv>(async (c, next) => {
  await enforceRateLimit(
    c.env.AIYO_RATE_LIMITER,
    `aiyo:${c.get("session").user.id}`,
    c.env,
  );
  await next();
});

const createSessionRoute = createRoute({
  method: "post",
  path: "/sessions",
  operationId: "createAiyoSession",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [sessionLimit, requirePermission("aiyoquiz:host")] as const,
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: createAiyoSessionRequestSchema },
      },
    },
  },
  responses: {
    201: {
      description: "Live lobby created",
      content: {
        "application/json": { schema: aiyoLiveSessionResponseSchema },
      },
    },
    ...errorResponses,
  },
});

const endSessionRoute = createRoute({
  method: "post",
  path: "/sessions/{id}/end",
  operationId: "endAiyoSession",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [requirePermission("aiyoquiz:host")] as const,
  request: { params: aiyoSessionIdParamsSchema },
  responses: {
    200: {
      description: "Ended live session",
      content: {
        "application/json": { schema: aiyoLiveSessionResponseSchema },
      },
    },
    ...errorResponses,
  },
});

const getSessionByCodeRoute = createRoute({
  method: "get",
  path: "/sessions/code/{joinCode}",
  operationId: "getAiyoSessionByCode",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [requirePermission("aiyoquiz:join")] as const,
  request: { params: aiyoJoinCodeParamsSchema },
  responses: {
    200: {
      description: "Lobby metadata",
      content: {
        "application/json": { schema: aiyoLiveSessionResponseSchema },
      },
    },
    ...errorResponses,
  },
});

const resultsRoute = createRoute({
  method: "get",
  path: "/sessions/{id}/results",
  operationId: "getAiyoSessionResults",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [requirePermission("aiyoquiz:view-results-own")] as const,
  request: { params: aiyoSessionIdParamsSchema },
  responses: {
    200: {
      description: "Finished session results",
      content: {
        "application/json": { schema: aiyoLiveResultsResponseSchema },
      },
    },
    ...errorResponses,
  },
});

const router = createRouter();

export const aiyoquizSessionRoutes = router
  .openapi(createSessionRoute, async (c) =>
    c.json(
      {
        data: await startLiveSession(
          c.env,
          c.get("session").user.id,
          c.req.valid("json").quizId,
        ),
      },
      201,
    ),
  )
  .openapi(endSessionRoute, async (c) =>
    c.json(
      {
        data: await endLiveSession(
          c.env,
          c.get("session").user.id,
          c.req.valid("param").id,
        ),
      },
      200,
    ),
  )
  .openapi(getSessionByCodeRoute, async (c) =>
    c.json(
      { data: await getLobbyByCode(c.env, c.req.valid("param").joinCode) },
      200,
    ),
  )
  .openapi(resultsRoute, async (c) => {
    const row = await findOwnedSession(
      c.env.DB,
      c.get("session").user.id,
      c.req.valid("param").id,
    );
    const results = await listSessionResults(c.env.DB, row.session.id);
    return c.json(
      { data: { session: publicSession(row.session, row.quizTitle), results } },
      200,
    );
  });
