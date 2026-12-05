import { createRoute } from "@hono/zod-openapi";
import {
  adminStudentDetailResponseSchema,
  adminStudentParamsSchema,
  adminStudentsListQuerySchema,
  adminStudentsListResponseSchema,
  createAdminStudentRequestSchema,
  updateAdminStudentRequestSchema,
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
  createAdminStudent,
  setAdminStudentStatus,
  updateAdminStudent,
} from "./admin.students.mutations";
import { getAdminStudent, listAdminStudents } from "./admin.students.queries";

const json = <T>(schema: T) => ({ "application/json": { schema } });
const errors = { ...errorResponses, 409: errorResponses[400] };

const listStudentsRoute = createRoute({
  method: "get",
  path: "/students",
  operationId: "listAdminStudents",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("student:list")] as const,
  request: { query: adminStudentsListQuerySchema },
  responses: {
    200: {
      description: "Registered student accounts",
      content: json(adminStudentsListResponseSchema),
    },
    ...errors,
  },
});

const getStudentRoute = createRoute({
  method: "get",
  path: "/students/{id}",
  operationId: "getAdminStudent",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("student:get")] as const,
  request: { params: adminStudentParamsSchema },
  responses: {
    200: {
      description: "Student profile details and linked guardians",
      content: json(adminStudentDetailResponseSchema),
    },
    ...errors,
  },
});

const createStudentRoute = createRoute({
  method: "post",
  path: "/students",
  operationId: "createAdminStudent",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("student:create")] as const,
  request: {
    body: { required: true, content: json(createAdminStudentRequestSchema) },
  },
  responses: {
    201: {
      description: "Student account created",
      content: json(adminStudentDetailResponseSchema),
    },
    ...errors,
  },
});

const updateStudentRoute = createRoute({
  method: "patch",
  path: "/students/{id}",
  operationId: "updateAdminStudent",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("student:update")] as const,
  request: {
    params: adminStudentParamsSchema,
    body: { required: true, content: json(updateAdminStudentRequestSchema) },
  },
  responses: {
    200: {
      description: "Student profile updated",
      content: json(adminStudentDetailResponseSchema),
    },
    ...errors,
  },
});

const disableStudentRoute = createRoute({
  method: "post",
  path: "/students/{id}/disable",
  operationId: "disableAdminStudent",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("student:disable")] as const,
  request: { params: adminStudentParamsSchema },
  responses: {
    200: {
      description: "Student account disabled",
      content: json(adminStudentDetailResponseSchema),
    },
    ...errors,
  },
});

const enableStudentRoute = createRoute({
  method: "post",
  path: "/students/{id}/enable",
  operationId: "enableAdminStudent",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("student:enable")] as const,
  request: { params: adminStudentParamsSchema },
  responses: {
    200: {
      description: "Student account enabled",
      content: json(adminStudentDetailResponseSchema),
    },
    ...errors,
  },
});

export const adminStudentsRoutes = createRouter()
  .openapi(listStudentsRoute, async (c) =>
    c.json(await listAdminStudents(c.env.DB, c.req.valid("query")), 200),
  )
  .openapi(getStudentRoute, async (c) =>
    c.json(
      { data: await getAdminStudent(c.env.DB, c.req.valid("param").id) },
      200,
    ),
  )
  .openapi(createStudentRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await createAdminStudent(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("json"),
        ),
      },
      201,
    );
  })
  .openapi(updateStudentRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await updateAdminStudent(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      200,
    );
  })
  .openapi(disableStudentRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await setAdminStudentStatus(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("param").id,
          "disabled",
        ),
      },
      200,
    );
  })
  .openapi(enableStudentRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await setAdminStudentStatus(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("param").id,
          "active",
        ),
      },
      200,
    );
  });
