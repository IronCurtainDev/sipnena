import { createRoute } from "@hono/zod-openapi";
import {
  createParentLinkRequestBodySchema,
  parentChildCoursesResponseSchema,
  parentChildParamsSchema,
  parentMeResponseSchema,
  parentOwnLinkRequestResponseSchema,
  parentOwnLinkRequestsListResponseSchema,
} from "@repo/contracts";
import {
  authMiddleware,
  mutationGuard,
  requirePermission,
} from "../../middleware/auth.middleware";
import {
  createRouter,
  errorResponses,
  privateSecurity,
} from "../../openapi/router";
import {
  createOwnParentLinkRequest,
  listOwnParentLinkRequests,
} from "./parent.link-requests";
import { getParentMe, listChildCourses } from "./parent.queries";

const json = <T>(schema: T) => ({ "application/json": { schema } });
const tag = { tags: ["Parent"], security: privateSecurity };

const router = createRouter();
router.use("*", authMiddleware, mutationGuard);

export const parentRoutes = router
  .openapi(
    createRoute({
      ...tag,
      method: "get",
      path: "/me",
      operationId: "getParentMe",
      middleware: [requirePermission("parent-child:list-own")] as const,
      responses: {
        200: {
          description: "Guardian profile and linked children",
          content: json(parentMeResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json({ data: await getParentMe(c.env, c.get("session").user.id) }, 200),
  )
  .openapi(
    createRoute({
      ...tag,
      method: "get",
      path: "/children/{studentUserId}/courses",
      operationId: "listParentChildCourses",
      middleware: [requirePermission("parent-child:view-progress")] as const,
      request: { params: parentChildParamsSchema },
      responses: {
        200: {
          description: "Linked child enrollments and progress counts",
          content: json(parentChildCoursesResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await listChildCourses(
            c.env,
            c.get("session").user.id,
            c.req.valid("param").studentUserId,
          ),
        },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...tag,
      method: "get",
      path: "/link-requests",
      operationId: "listParentOwnLinkRequests",
      middleware: [requirePermission("parent-link:list-own")] as const,
      responses: {
        200: {
          description: "Own parent link verification requests",
          content: json(parentOwnLinkRequestsListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await listOwnParentLinkRequests(
            c.env,
            c.get("session").user.id,
          ),
        },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...tag,
      method: "post",
      path: "/link-requests",
      operationId: "createParentOwnLinkRequest",
      middleware: [requirePermission("parent-link:create-own")] as const,
      request: {
        body: {
          required: true,
          content: json(createParentLinkRequestBodySchema),
        },
      },
      responses: {
        201: {
          description: "Parent link verification request created",
          content: json(parentOwnLinkRequestResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await createOwnParentLinkRequest(
            c.env,
            c.get("session").user.id,
            c.req.valid("json"),
          ),
        },
        201,
      ),
  );
