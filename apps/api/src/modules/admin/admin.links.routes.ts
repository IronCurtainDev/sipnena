import { createRoute } from "@hono/zod-openapi";
import {
  adminParentAccountResponseSchema,
  adminParentLinkRequestResponseSchema,
  adminParentLinkRequestsListResponseSchema,
  adminParentLinkRequestsQuerySchema,
  adminParentLinkResponseSchema,
  adminParentLinksListQuerySchema,
  adminParentLinksListResponseSchema,
  adminParentsListQuerySchema,
  adminParentsListResponseSchema,
  adminRecordIdParamsSchema,
  approveParentLinkRequestSchema,
  createAdminParentLinkRequestSchema,
  createAdminParentRequestSchema,
  rejectParentLinkRequestSchema,
} from "@repo/contracts";
import {
  requirePermission,
  sessionRole,
} from "../../middleware/auth.middleware";
import {
  createRouter,
  errorResponses,
  privateSecurity,
} from "../../openapi/router";
import {
  approveAdminParentLinkRequest,
  rejectAdminParentLinkRequest,
} from "./admin.link-requests.mutations";
import { listAdminParentLinkRequests } from "./admin.link-requests.queries";
import {
  createAdminParent,
  createAdminParentLink,
  deleteAdminParentLink,
} from "./admin.links.mutations";
import { listAdminParentLinks, listAdminParents } from "./admin.links.queries";

const json = <T>(schema: T) => ({ "application/json": { schema } });
const errors = { ...errorResponses, 409: errorResponses[400] };

const listParentsRoute = createRoute({
  method: "get",
  path: "/parents",
  operationId: "listAdminParents",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("parent-link:list")] as const,
  request: { query: adminParentsListQuerySchema },
  responses: {
    200: {
      description: "Parent and guardian accounts",
      content: json(adminParentsListResponseSchema),
    },
    ...errors,
  },
});

const createParentRoute = createRoute({
  method: "post",
  path: "/parents",
  operationId: "createAdminParent",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("parent-link:create")] as const,
  request: {
    body: { required: true, content: json(createAdminParentRequestSchema) },
  },
  responses: {
    201: {
      description: "Parent account registered",
      content: json(adminParentAccountResponseSchema),
    },
    ...errors,
  },
});

const listLinksRoute = createRoute({
  method: "get",
  path: "/parent-links",
  operationId: "listAdminParentLinks",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("parent-link:list")] as const,
  request: { query: adminParentLinksListQuerySchema },
  responses: {
    200: {
      description: "Active parent–child links",
      content: json(adminParentLinksListResponseSchema),
    },
    ...errors,
  },
});

const createLinkRoute = createRoute({
  method: "post",
  path: "/parent-links",
  operationId: "createAdminParentLink",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("parent-link:create")] as const,
  request: {
    body: { required: true, content: json(createAdminParentLinkRequestSchema) },
  },
  responses: {
    201: {
      description: "Parent linked to student",
      content: json(adminParentLinkResponseSchema),
    },
    ...errors,
  },
});

const deleteLinkRoute = createRoute({
  method: "delete",
  path: "/parent-links/{id}",
  operationId: "deleteAdminParentLink",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("parent-link:delete")] as const,
  request: { params: adminRecordIdParamsSchema },
  responses: {
    204: { description: "Parent–child link removed" },
    ...errors,
  },
});

const listRequestsRoute = createRoute({
  method: "get",
  path: "/parent-link-requests",
  operationId: "listAdminParentLinkRequests",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("parent-link:list")] as const,
  request: { query: adminParentLinkRequestsQuerySchema },
  responses: {
    200: {
      description: "Parent–child verification requests",
      content: json(adminParentLinkRequestsListResponseSchema),
    },
    ...errors,
  },
});

const approveRequestRoute = createRoute({
  method: "post",
  path: "/parent-link-requests/{id}/approve",
  operationId: "approveAdminParentLinkRequest",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("parent-link:approve")] as const,
  request: {
    params: adminRecordIdParamsSchema,
    body: { required: true, content: json(approveParentLinkRequestSchema) },
  },
  responses: {
    200: {
      description: "Parent link request approved",
      content: json(adminParentLinkRequestResponseSchema),
    },
    ...errors,
  },
});

const rejectRequestRoute = createRoute({
  method: "post",
  path: "/parent-link-requests/{id}/reject",
  operationId: "rejectAdminParentLinkRequest",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("parent-link:reject")] as const,
  request: {
    params: adminRecordIdParamsSchema,
    body: { required: true, content: json(rejectParentLinkRequestSchema) },
  },
  responses: {
    200: {
      description: "Parent link request rejected",
      content: json(adminParentLinkRequestResponseSchema),
    },
    ...errors,
  },
});

export const adminLinksRoutes = createRouter()
  .openapi(listParentsRoute, async (c) =>
    c.json(await listAdminParents(c.env.DB, c.req.valid("query")), 200),
  )
  .openapi(createParentRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await createAdminParent(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("json"),
        ),
      },
      201,
    );
  })
  .openapi(listLinksRoute, async (c) =>
    c.json(await listAdminParentLinks(c.env.DB, c.req.valid("query")), 200),
  )
  .openapi(createLinkRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await createAdminParentLink(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("json"),
        ),
      },
      201,
    );
  })
  .openapi(deleteLinkRoute, async (c) => {
    await deleteAdminParentLink(
      c.env,
      c.get("session").user.id,
      c.req.valid("param").id,
    );
    return c.body(null, 204);
  })
  .openapi(listRequestsRoute, async (c) =>
    c.json(
      await listAdminParentLinkRequests(c.env.DB, c.req.valid("query")),
      200,
    ),
  )
  .openapi(approveRequestRoute, async (c) =>
    c.json(
      {
        data: await approveAdminParentLinkRequest(
          c.env,
          c.get("session").user.id,
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      200,
    ),
  )
  .openapi(rejectRequestRoute, async (c) =>
    c.json(
      {
        data: await rejectAdminParentLinkRequest(
          c.env,
          c.get("session").user.id,
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      200,
    ),
  );
