import { createRoute } from "@hono/zod-openapi";
import {
  aiyoJoinCodeParamsSchema,
  aiyoLiveResultsResponseSchema,
  aiyoLiveSessionResponseSchema,
  aiyoQuizIdParamsSchema,
  aiyoQuizListQuerySchema,
  aiyoQuizListResponseSchema,
  aiyoQuizResponseSchema,
  aiyoSessionIdParamsSchema,
  createAiyoQuizRequestSchema,
  createAiyoSessionRequestSchema,
  updateAiyoQuizRequestSchema,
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
import { aiyoquizJoinRoutes, aiyoRouteGuard } from "./aiyoquiz.join";
import { aiyoquizLiveRoutes } from "./aiyoquiz.live";
import {
  findOwnedSession,
  getOwnQuizDetail,
  listOwnQuizzes,
  listSessionResults,
  publicSession,
} from "./aiyoquiz.queries";
import {
  createQuiz,
  getLobbyByCode,
  removeOwnQuiz,
  startLiveSession,
  updateOwnQuiz,
} from "./aiyoquiz.service";

const sessionLimit = createMiddleware<AppEnv>(async (c, next) => {
  await enforceRateLimit(
    c.env.AIYO_RATE_LIMITER,
    `aiyo:${c.get("session").user.id}`,
    c.env,
  );
  await next();
});

const listRoute = createRoute({
  method: "get",
  path: "/quizzes",
  operationId: "listAiyoQuizzes",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [requirePermission("aiyoquiz:list-own")] as const,
  request: { query: aiyoQuizListQuerySchema },
  responses: {
    200: {
      description: "Own AiyoQuiz quizzes",
      content: { "application/json": { schema: aiyoQuizListResponseSchema } },
    },
    ...errorResponses,
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/quizzes/{id}",
  operationId: "getAiyoQuiz",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [requirePermission("aiyoquiz:list-own")] as const,
  request: { params: aiyoQuizIdParamsSchema },
  responses: {
    200: {
      description: "Quiz detail",
      content: { "application/json": { schema: aiyoQuizResponseSchema } },
    },
    ...errorResponses,
  },
});

const createQuizRoute = createRoute({
  method: "post",
  path: "/quizzes",
  operationId: "createAiyoQuiz",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [requirePermission("aiyoquiz:create")] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: createAiyoQuizRequestSchema } },
    },
  },
  responses: {
    201: {
      description: "Created quiz",
      content: { "application/json": { schema: aiyoQuizResponseSchema } },
    },
    ...errorResponses,
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/quizzes/{id}",
  operationId: "updateAiyoQuiz",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [requirePermission("aiyoquiz:update-own")] as const,
  request: {
    params: aiyoQuizIdParamsSchema,
    body: {
      required: true,
      content: { "application/json": { schema: updateAiyoQuizRequestSchema } },
    },
  },
  responses: {
    200: {
      description: "Updated quiz",
      content: { "application/json": { schema: aiyoQuizResponseSchema } },
    },
    ...errorResponses,
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/quizzes/{id}",
  operationId: "deleteAiyoQuiz",
  tags: ["AiyoQuiz"],
  security: privateSecurity,
  middleware: [requirePermission("aiyoquiz:delete-own")] as const,
  request: { params: aiyoQuizIdParamsSchema },
  responses: {
    204: { description: "Deleted" },
    ...errorResponses,
  },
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
router.use("*", aiyoRouteGuard);

export const aiyoquizRoutes = router
  .route("/", aiyoquizJoinRoutes)
  .route("/", aiyoquizLiveRoutes)
  .openapi(listRoute, async (c) =>
    c.json(
      await listOwnQuizzes(
        c.env.DB,
        c.get("session").user.id,
        c.req.valid("query"),
      ),
      200,
    ),
  )
  .openapi(getRoute, async (c) =>
    c.json(
      {
        data: await getOwnQuizDetail(
          c.env.DB,
          c.get("session").user.id,
          c.req.valid("param").id,
        ),
      },
      200,
    ),
  )
  .openapi(createQuizRoute, async (c) =>
    c.json(
      {
        data: await createQuiz(
          c.env,
          c.get("session").user.id,
          c.req.valid("json"),
        ),
      },
      201,
    ),
  )
  .openapi(updateRoute, async (c) =>
    c.json(
      {
        data: await updateOwnQuiz(
          c.env,
          c.get("session").user.id,
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      200,
    ),
  )
  .openapi(deleteRoute, async (c) => {
    await removeOwnQuiz(
      c.env,
      c.get("session").user.id,
      c.req.valid("param").id,
    );
    return c.body(null, 204);
  })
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
