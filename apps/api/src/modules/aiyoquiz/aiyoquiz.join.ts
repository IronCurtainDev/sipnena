import {
  aiyoGuestJoinResponseSchema,
  aiyoJoinCodeParamsSchema,
  aiyoJoinInfoResponseSchema,
  joinAiyoQuizRequestSchema,
} from "@repo/contracts";
import { createRoute } from "@hono/zod-openapi";
import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { authSettings } from "../../auth/config";
import { AppError } from "../../lib/errors";
import { clientIp, enforceRateLimit } from "../../lib/rate-limit";
import {
  authMiddleware,
  mutationGuard,
} from "../../middleware/auth.middleware";
import {
  createRouter,
  errorResponses,
  publicSecurity,
} from "../../openapi/router";
import type { AppEnv } from "../../types/context";
import { getGuestJoinInfo } from "./aiyoquiz.live-status";
import { joinGuest } from "./aiyoquiz.service";

export const aiyoRouteGuard = createMiddleware<AppEnv>(async (c, next) => {
  const path = c.req.path;
  const guestJoin = c.req.method === "POST" && /\/aiyoquiz\/join$/.test(path);
  const guestJoinInfo =
    c.req.method === "GET" && /\/aiyoquiz\/join\/[^/]+$/.test(path);
  const guestPlay =
    /\/aiyoquiz\/live\//.test(path) && c.req.query("role") !== "host";
  if (guestJoin || guestJoinInfo || guestPlay) return next();
  return authMiddleware(c, async () => {
    await mutationGuard(c, next);
  });
});

const joinInfoRoute = createRoute({
  method: "get",
  path: "/join/{joinCode}",
  operationId: "getAiyoJoinInfo",
  tags: ["AiyoQuiz"],
  security: publicSecurity,
  request: { params: aiyoJoinCodeParamsSchema },
  responses: {
    200: {
      description: "Public lobby title, live status, and joined student count",
      content: {
        "application/json": { schema: aiyoJoinInfoResponseSchema },
      },
    },
    ...errorResponses,
  },
});

const joinRoute = createRoute({
  method: "post",
  path: "/join",
  operationId: "joinAiyoQuiz",
  tags: ["AiyoQuiz"],
  security: publicSecurity,
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: joinAiyoQuizRequestSchema },
      },
    },
  },
  responses: {
    201: {
      description: "Guest player ticket for this join code",
      content: {
        "application/json": { schema: aiyoGuestJoinResponseSchema },
      },
    },
    ...errorResponses,
  },
});

function assertTrustedOrigin(c: Context<AppEnv>) {
  const origin = c.req.header("origin");
  const trusted = authSettings(c.env).trustedOrigins;
  if (!origin || !trusted.includes(origin)) {
    throw new AppError("INVALID_ORIGIN", "Request origin is not allowed", 403);
  }
}

const router = createRouter();

export const aiyoquizJoinRoutes = router
  .openapi(joinInfoRoute, async (c) => {
    await enforceRateLimit(
      c.env.AIYO_RATE_LIMITER,
      `aiyo-join-info:${clientIp(c.req.raw, c.env)}`,
      c.env,
    );
    return c.json(
      {
        data: await getGuestJoinInfo(c.env, c.req.valid("param").joinCode),
      },
      200,
    );
  })
  .openapi(joinRoute, async (c) => {
    assertTrustedOrigin(c);
    await enforceRateLimit(
      c.env.AIYO_RATE_LIMITER,
      `aiyo-join:${clientIp(c.req.raw, c.env)}`,
      c.env,
    );
    const body = c.req.valid("json");
    return c.json(
      {
        data: await joinGuest(
          c.env,
          body.joinCode,
          body.displayName,
          body.avatar,
        ),
      },
      201,
    );
  });
