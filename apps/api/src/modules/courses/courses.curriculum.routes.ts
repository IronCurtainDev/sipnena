import { createRoute, z } from "@hono/zod-openapi";
import {
  courseIdParamsSchema,
  courseLessonParamsSchema,
  courseLessonSchema,
  courseResponseSchema,
  courseUnitParamsSchema,
  courseUnitSchema,
  createLessonRequestSchema,
  createUnitRequestSchema,
  reorderUnitsRequestSchema,
  updateLessonRequestSchema,
  updateUnitRequestSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import {
  addLesson,
  addUnit,
  deleteLesson,
  deleteUnit,
  reorderUnits,
  updateLesson,
  updateUnit,
} from "./courses.curriculum";
import {
  courseSessionUser,
  json,
  teacherCoursesOpenApi,
} from "./courses.route-shared";

const courseUnitResponseSchema = z
  .object({ data: courseUnitSchema })
  .meta({ id: "CourseUnitResponse" });
const courseLessonResponseSchema = z
  .object({ data: courseLessonSchema })
  .meta({ id: "CourseLessonResponse" });

const addUnitRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "post",
  path: "/{id}/units",
  operationId: "addCourseUnit",
  middleware: [requirePermission("course:update-own")] as const,
  request: {
    params: courseIdParamsSchema,
    body: { required: true, content: json(createUnitRequestSchema) },
  },
  responses: {
    201: { description: "Unit added", content: json(courseUnitResponseSchema) },
    ...errorResponses,
  },
});

const updateUnitRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "patch",
  path: "/{id}/units/{unitId}",
  operationId: "updateCourseUnit",
  middleware: [requirePermission("course:update-own")] as const,
  request: {
    params: courseUnitParamsSchema,
    body: { required: true, content: json(updateUnitRequestSchema) },
  },
  responses: {
    200: {
      description: "Updated unit",
      content: json(courseUnitResponseSchema),
    },
    ...errorResponses,
  },
});

const reorderUnitsRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "post",
  path: "/{id}/units/reorder",
  operationId: "reorderCourseUnits",
  middleware: [requirePermission("course:update-own")] as const,
  request: {
    params: courseIdParamsSchema,
    body: { required: true, content: json(reorderUnitsRequestSchema) },
  },
  responses: {
    200: {
      description: "Course with reordered units",
      content: json(courseResponseSchema),
    },
    ...errorResponses,
  },
});

const deleteUnitRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "delete",
  path: "/{id}/units/{unitId}",
  operationId: "deleteCourseUnit",
  middleware: [requirePermission("course:update-own")] as const,
  request: { params: courseUnitParamsSchema },
  responses: { 204: { description: "Unit deleted" }, ...errorResponses },
});

const addLessonRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "post",
  path: "/{id}/lessons",
  operationId: "addCourseLesson",
  middleware: [requirePermission("course:update-own")] as const,
  request: {
    params: courseIdParamsSchema,
    body: { required: true, content: json(createLessonRequestSchema) },
  },
  responses: {
    201: {
      description: "Lesson added",
      content: json(courseLessonResponseSchema),
    },
    ...errorResponses,
  },
});

const updateLessonRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "patch",
  path: "/{id}/lessons/{lessonId}",
  operationId: "updateCourseLesson",
  middleware: [requirePermission("course:update-own")] as const,
  request: {
    params: courseLessonParamsSchema,
    body: { required: true, content: json(updateLessonRequestSchema) },
  },
  responses: {
    200: {
      description: "Updated lesson",
      content: json(courseLessonResponseSchema),
    },
    ...errorResponses,
  },
});

const deleteLessonRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "delete",
  path: "/{id}/lessons/{lessonId}",
  operationId: "deleteCourseLesson",
  middleware: [requirePermission("course:update-own")] as const,
  request: { params: courseLessonParamsSchema },
  responses: { 204: { description: "Lesson deleted" }, ...errorResponses },
});

export const coursesCurriculumRoutes = createRouter()
  .openapi(addUnitRoute, async (c) => {
    const user = courseSessionUser(c);
    return c.json(
      {
        data: await addUnit(
          c.env,
          user.id,
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      201,
    );
  })
  .openapi(updateUnitRoute, async (c) => {
    const user = courseSessionUser(c);
    return c.json(
      {
        data: await updateUnit(
          c.env,
          user.id,
          c.req.valid("param").id,
          c.req.valid("param").unitId,
          c.req.valid("json"),
        ),
      },
      200,
    );
  })
  .openapi(reorderUnitsRoute, async (c) => {
    const user = courseSessionUser(c);
    return c.json(
      {
        data: await reorderUnits(
          c.env,
          user.id,
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      200,
    );
  })
  .openapi(deleteUnitRoute, async (c) => {
    const user = courseSessionUser(c);
    await deleteUnit(
      c.env,
      user.id,
      c.req.valid("param").id,
      c.req.valid("param").unitId,
    );
    return c.body(null, 204);
  })
  .openapi(addLessonRoute, async (c) => {
    const user = courseSessionUser(c);
    return c.json(
      {
        data: await addLesson(
          c.env,
          user.id,
          c.req.valid("param").id,
          c.req.valid("json"),
        ),
      },
      201,
    );
  })
  .openapi(updateLessonRoute, async (c) => {
    const user = courseSessionUser(c);
    return c.json(
      {
        data: await updateLesson(
          c.env,
          user.id,
          c.req.valid("param").id,
          c.req.valid("param").lessonId,
          c.req.valid("json"),
        ),
      },
      200,
    );
  })
  .openapi(deleteLessonRoute, async (c) => {
    const user = courseSessionUser(c);
    await deleteLesson(
      c.env,
      user.id,
      c.req.valid("param").id,
      c.req.valid("param").lessonId,
    );
    return c.body(null, 204);
  });
