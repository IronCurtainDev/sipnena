import { createRoute, z } from "@hono/zod-openapi";
import {
  adminAuditListQuerySchema,
  adminAuditListResponseSchema,
  adminFilesListResponseSchema,
  adminOverviewResponseSchema,
  paginationRequestSchema,
} from "@repo/contracts";
import { permissionsFor } from "../../auth/access-control";
import {
  authMiddleware,
  mutationGuard,
  requireAnyPermission,
  requirePermission,
  sessionRole,
} from "../../middleware/auth.middleware";
import {
  createRouter,
  errorResponses,
  privateSecurity,
} from "../../openapi/router";
import { listAdminAudit } from "./admin.audit";
import { adminLinksRoutes } from "./admin.links.routes";
import { getAdminOverview } from "./admin.overview.queries";
import { adminReportsRoutes } from "./admin.reports.routes";
import {
  deleteFileForAdmin,
  downloadFileForAdmin,
  listFilesForAdmin,
} from "./admin.service";
import { adminStudentsRoutes } from "./admin.students.routes";
import { adminTeachersRoutes } from "./admin.teachers.routes";

const fileParams = z.object({ id: z.uuid() });

const overviewRoute = createRoute({
  method: "get",
  path: "/overview",
  operationId: "getAdminOverview",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [
    requireAnyPermission(
      "teacher:list",
      "student:list",
      "parent-link:list",
      "guardian-report:list",
      "user:list",
      "file:list-any",
      "role:list",
      "audit:list",
    ),
  ] as const,
  responses: {
    200: {
      description: "Permission-scoped admin operations summary",
      content: {
        "application/json": {
          schema: adminOverviewResponseSchema,
        },
      },
    },
    ...errorResponses,
  },
});

const listAuditRoute = createRoute({
  method: "get",
  path: "/audit",
  operationId: "listAdminAudit",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("audit:list")] as const,
  request: { query: adminAuditListQuerySchema },
  responses: {
    200: {
      description: "Recent admin actions, newest first",
      content: {
        "application/json": {
          schema: adminAuditListResponseSchema,
        },
      },
    },
    ...errorResponses,
  },
});

const listFilesRoute = createRoute({
  method: "get",
  path: "/files",
  operationId: "listAdminFiles",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("file:list-any")] as const,
  request: { query: paginationRequestSchema },
  responses: {
    200: {
      description: "Recent files across all users, newest first",
      content: {
        "application/json": {
          schema: adminFilesListResponseSchema,
        },
      },
    },
    ...errorResponses,
  },
});

const downloadFileRoute = createRoute({
  method: "get",
  path: "/files/{id}/content",
  operationId: "downloadAdminFile",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("file:download-any")] as const,
  request: { params: fileParams },
  responses: {
    200: {
      description: "Admin file download",
      content: {
        "application/octet-stream": {
          schema: z.string().openapi({ format: "binary" }),
        },
      },
    },
    ...errorResponses,
  },
});

const deleteFileRoute = createRoute({
  method: "delete",
  path: "/files/{id}",
  operationId: "deleteAdminFile",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("file:delete-any")] as const,
  request: { params: fileParams },
  responses: {
    204: { description: "File deleted by an administrator" },
    ...errorResponses,
  },
});

const router = createRouter();
router.use("*", authMiddleware, mutationGuard);

export const adminRoutes = router
  .openapi(overviewRoute, async (c) => {
    const granted = new Set(
      await permissionsFor(c.env, sessionRole(c.get("session"))),
    );
    return c.json({ data: await getAdminOverview(c.env.DB, granted) }, 200);
  })
  .openapi(listAuditRoute, async (c) =>
    c.json(await listAdminAudit(c.env.DB, c.req.valid("query")), 200),
  )
  .openapi(listFilesRoute, async (c) =>
    c.json(await listFilesForAdmin(c.env, c.req.valid("query")), 200),
  )
  .openapi(downloadFileRoute, (c) =>
    downloadFileForAdmin(
      c.env,
      c.req.valid("param").id,
      c.get("session").user.id,
    ),
  )
  .openapi(deleteFileRoute, async (c) => {
    await deleteFileForAdmin(
      c.env,
      c.req.valid("param").id,
      c.get("session").user.id,
    );
    return c.body(null, 204);
  })
  .route("/", adminTeachersRoutes)
  .route("/", adminStudentsRoutes)
  .route("/", adminLinksRoutes)
  .route("/", adminReportsRoutes);
