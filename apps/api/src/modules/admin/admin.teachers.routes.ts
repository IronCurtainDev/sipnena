import { createRoute } from "@hono/zod-openapi";
import {
  adminTeacherParamsSchema,
  adminTeacherResponseSchema,
  adminTeachersListQuerySchema,
  adminTeachersListResponseSchema,
  createAdminTeacherRequestSchema,
  updateAdminTeacherRequestSchema,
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
  createAdminTeacher,
  setAdminTeacherStatus,
  updateAdminTeacher,
} from "./admin.teachers.mutations";
import { getAdminTeacher, listAdminTeachers } from "./admin.teachers.queries";

const json = <T>(schema: T) => ({ "application/json": { schema } });
const errors = { ...errorResponses, 409: errorResponses[400] };

const listTeachersRoute = createRoute({
  method: "get",
  path: "/teachers",
  operationId: "listAdminTeachers",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("teacher:list")] as const,
  request: { query: adminTeachersListQuerySchema },
  responses: {
    200: {
      description: "Registered teacher accounts",
      content: json(adminTeachersListResponseSchema),
    },
    ...errors,
  },
});

const getTeacherRoute = createRoute({
  method: "get",
  path: "/teachers/{id}",
  operationId: "getAdminTeacher",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("teacher:get")] as const,
  request: { params: adminTeacherParamsSchema },
  responses: {
    200: {
      description: "Teacher profile details",
      content: json(adminTeacherResponseSchema),
    },
    ...errors,
  },
});

const createTeacherRoute = createRoute({
  method: "post",
  path: "/teachers",
  operationId: "createAdminTeacher",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("teacher:create")] as const,
  request: {
    body: { required: true, content: json(createAdminTeacherRequestSchema) },
  },
  responses: {
    201: {
      description: "Teacher account created",
      content: json(adminTeacherResponseSchema),
    },
    ...errors,
  },
});

const updateTeacherRoute = createRoute({
  method: "patch",
  path: "/teachers/{id}",
  operationId: "updateAdminTeacher",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("teacher:update")] as const,
  request: {
    params: adminTeacherParamsSchema,
    body: { required: true, content: json(updateAdminTeacherRequestSchema) },
  },
  responses: {
    200: {
      description: "Teacher profile updated",
      content: json(adminTeacherResponseSchema),
    },
    ...errors,
  },
});

const disableTeacherRoute = createRoute({
  method: "post",
  path: "/teachers/{id}/disable",
  operationId: "disableAdminTeacher",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("teacher:disable")] as const,
  request: { params: adminTeacherParamsSchema },
  responses: {
    200: {
      description: "Teacher account disabled",
      content: json(adminTeacherResponseSchema),
    },
    ...errors,
  },
});

const enableTeacherRoute = createRoute({
  method: "post",
  path: "/teachers/{id}/enable",
  operationId: "enableAdminTeacher",
  tags: ["Admin"],
  security: privateSecurity,
  middleware: [requirePermission("teacher:enable")] as const,
  request: { params: adminTeacherParamsSchema },
  responses: {
    200: {
      description: "Teacher account enabled",
      content: json(adminTeacherResponseSchema),
    },
    ...errors,
  },
});

export const adminTeachersRoutes = createRouter()
  .openapi(listTeachersRoute, async (c) =>
    c.json(await listAdminTeachers(c.env.DB, c.req.valid("query")), 200),
  )
  .openapi(getTeacherRoute, async (c) =>
    c.json(
      { data: await getAdminTeacher(c.env.DB, c.req.valid("param").id) },
      200,
    ),
  )
  .openapi(createTeacherRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await createAdminTeacher(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("json"),
        ),
      },
      201,
    );
  })
  .openapi(updateTeacherRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await updateAdminTeacher(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      200,
    );
  })
  .openapi(disableTeacherRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await setAdminTeacherStatus(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("param").id,
          "disabled",
        ),
      },
      200,
    );
  })
  .openapi(enableTeacherRoute, async (c) => {
    const s = c.get("session");
    return c.json(
      {
        data: await setAdminTeacherStatus(
          c.env,
          { userId: s.user.id, role: sessionRole(s) },
          c.req.valid("param").id,
          "active",
        ),
      },
      200,
    );
  });
