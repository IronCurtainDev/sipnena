import { createRoute } from "@hono/zod-openapi";
import {
  aiyoQuizIdParamsSchema,
  aiyoQuizListQuerySchema,
  aiyoQuizListResponseSchema,
  aiyoQuizResponseSchema,
  createAiyoQuizRequestSchema,
  updateAiyoQuizRequestSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import {
  createRouter,
  errorResponses,
  privateSecurity,
} from "../../openapi/router";
import { aiyoquizJoinRoutes, aiyoRouteGuard } from "./aiyoquiz.join";
import { aiyoquizLiveRoutes } from "./aiyoquiz.live";
import { listQuizzesWithLiveStatus } from "./aiyoquiz.live-status";
import { getOwnQuizDetail } from "./aiyoquiz.queries";
import { createQuiz, removeOwnQuiz, updateOwnQuiz } from "./aiyoquiz.service";
import { aiyoquizSessionRoutes } from "./aiyoquiz.sessions";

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

const router = createRouter();
router.use("*", aiyoRouteGuard);

export const aiyoquizRoutes = router
  .route("/", aiyoquizJoinRoutes)
  .route("/", aiyoquizLiveRoutes)
  .route("/", aiyoquizSessionRoutes)
  .openapi(listRoute, async (c) =>
    c.json(
      await listQuizzesWithLiveStatus(
        c.env,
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
  });
