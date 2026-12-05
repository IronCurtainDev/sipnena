import { createRoute } from "@hono/zod-openapi";
import {
  adminGuardianReportResponseSchema,
  adminGuardianReportsListResponseSchema,
  adminGuardianReportsQuerySchema,
  adminRecordIdParamsSchema,
  dismissGuardianReportSchema,
  resolveGuardianReportSchema,
} from "@repo/contracts";
import { permissionsFor } from "../../auth/access-control";
import { AppError } from "../../lib/errors";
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
  dismissAdminGuardianReport,
  resolveAdminGuardianReport,
} from "./admin.reports.mutations";
import { listAdminGuardianReports } from "./admin.reports.queries";

const json = <T>(schema: T) => ({ "application/json": { schema } });
const errors = { ...errorResponses, 409: errorResponses[400] };

const listReportsRoute = createRoute({
  method: "get",
  path: "/guardian-reports",
  operationId: "listAdminGuardianReports",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("guardian-report:list")] as const,
  request: { query: adminGuardianReportsQuerySchema },
  responses: {
    200: {
      description: "Guardian access and safety reports",
      content: json(adminGuardianReportsListResponseSchema),
    },
    ...errors,
  },
});

const resolveReportRoute = createRoute({
  method: "post",
  path: "/guardian-reports/{id}/resolve",
  operationId: "resolveAdminGuardianReport",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("guardian-report:resolve")] as const,
  request: {
    params: adminRecordIdParamsSchema,
    body: { required: true, content: json(resolveGuardianReportSchema) },
  },
  responses: {
    200: {
      description: "Guardian safety report resolved",
      content: json(adminGuardianReportResponseSchema),
    },
    ...errors,
  },
});

const dismissReportRoute = createRoute({
  method: "post",
  path: "/guardian-reports/{id}/dismiss",
  operationId: "dismissAdminGuardianReport",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("guardian-report:dismiss")] as const,
  request: {
    params: adminRecordIdParamsSchema,
    body: { required: true, content: json(dismissGuardianReportSchema) },
  },
  responses: {
    200: {
      description: "Guardian safety report dismissed",
      content: json(adminGuardianReportResponseSchema),
    },
    ...errors,
  },
});

export const adminReportsRoutes = createRouter()
  .openapi(listReportsRoute, async (c) =>
    c.json(await listAdminGuardianReports(c.env.DB, c.req.valid("query")), 200),
  )
  .openapi(resolveReportRoute, async (c) => {
    const s = c.get("session");
    const input = c.req.valid("json");
    if (input.unlinkTarget) {
      const granted = await permissionsFor(c.env, sessionRole(s));
      if (!granted.includes("parent-link:delete")) {
        throw new AppError(
          "FORBIDDEN",
          "You need parent-link:delete to unlink a guardian while resolving a report",
          403,
        );
      }
    }
    return c.json(
      {
        data: await resolveAdminGuardianReport(
          c.env,
          s.user.id,
          c.req.valid("param").id,
          input,
        ),
      },
      200,
    );
  })
  .openapi(dismissReportRoute, async (c) =>
    c.json(
      {
        data: await dismissAdminGuardianReport(
          c.env,
          c.get("session").user.id,
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      200,
    ),
  );
