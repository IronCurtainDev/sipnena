import { createRoute } from "@hono/zod-openapi";
import {
  addClassMemberRequestSchema,
  assignCourseToClassesRequestSchema,
  classResponseSchema,
  classesListResponseSchema,
  createClassRequestSchema,
  opsListQuerySchema,
  courseIdParamsSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import {
  assignCourseToClasses,
  addClassMember,
  createClass,
  listOwnClasses,
  removeClassMember,
} from "./courses.classes";
import {
  courseClassIdParamsSchema,
  courseClassMemberParamsSchema,
} from "./courses.params";
import {
  courseSessionUserId,
  teacherCoursesOpenApi,
  json,
} from "./courses.route-shared";

const listClassesRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "get",
  path: "/classes",
  operationId: "listCourseClasses",
  middleware: [requirePermission("class:list-own")] as const,
  request: { query: opsListQuerySchema },
  responses: {
    200: {
      description: "Teacher-owned classes",
      content: json(classesListResponseSchema),
    },
    ...errorResponses,
  },
});

const createClassRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "post",
  path: "/classes",
  operationId: "createCourseClass",
  middleware: [requirePermission("class:create")] as const,
  request: {
    body: { required: true, content: json(createClassRequestSchema) },
  },
  responses: {
    201: { description: "Class created", content: json(classResponseSchema) },
    ...errorResponses,
  },
});

const addClassMemberRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "post",
  path: "/classes/{classId}/members",
  operationId: "addCourseClassMember",
  middleware: [requirePermission("class:update-own")] as const,
  request: {
    params: courseClassIdParamsSchema,
    body: { required: true, content: json(addClassMemberRequestSchema) },
  },
  responses: {
    200: {
      description: "Class with new member",
      content: json(classResponseSchema),
    },
    ...errorResponses,
  },
});

const removeClassMemberRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "delete",
  path: "/classes/{classId}/members/{studentUserId}",
  operationId: "removeCourseClassMember",
  middleware: [requirePermission("class:update-own")] as const,
  request: { params: courseClassMemberParamsSchema },
  responses: {
    200: {
      description: "Class after member removal",
      content: json(classResponseSchema),
    },
    ...errorResponses,
  },
});

const assignClassesRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "post",
  path: "/{id}/assign-classes",
  operationId: "assignCourseToClasses",
  middleware: [requirePermission("course:update-own")] as const,
  request: {
    params: courseIdParamsSchema,
    body: {
      required: true,
      content: json(assignCourseToClassesRequestSchema),
    },
  },
  responses: {
    204: { description: "Course assigned to classes" },
    ...errorResponses,
  },
});

export const coursesOpsClassesRoutes = createRouter()
  .openapi(listClassesRoute, async (c) =>
    c.json(
      await listOwnClasses(c.env, courseSessionUserId(c), c.req.valid("query")),
      200,
    ),
  )
  .openapi(createClassRoute, async (c) =>
    c.json(
      {
        data: await createClass(
          c.env,
          courseSessionUserId(c),
          c.req.valid("json"),
        ),
      },
      201,
    ),
  )
  .openapi(addClassMemberRoute, async (c) =>
    c.json(
      {
        data: await addClassMember(
          c.env,
          courseSessionUserId(c),
          c.req.valid("param").classId,
          c.req.valid("json"),
        ),
      },
      200,
    ),
  )
  .openapi(removeClassMemberRoute, async (c) =>
    c.json(
      {
        data: await removeClassMember(
          c.env,
          courseSessionUserId(c),
          c.req.valid("param").classId,
          c.req.valid("param").studentUserId,
        ),
      },
      200,
    ),
  )
  .openapi(assignClassesRoute, async (c) => {
    await assignCourseToClasses(
      c.env,
      courseSessionUserId(c),
      c.req.valid("param").id,
      c.req.valid("json"),
    );
    return c.body(null, 204);
  });
