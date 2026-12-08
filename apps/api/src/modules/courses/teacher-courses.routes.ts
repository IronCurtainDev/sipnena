import { createRoute } from "@hono/zod-openapi";
import {
  courseIdParamsSchema,
  courseListQuerySchema,
  courseListResponseSchema,
  courseResponseSchema,
  createCourseRequestSchema,
  duplicateCourseRequestSchema,
  updateCourseRequestSchema,
} from "@repo/contracts";
import { permissionsFor } from "../../auth/access-control";
import { AppError } from "../../lib/errors";
import {
  requirePermission,
  sessionRole,
} from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import { coursesAiImportRoutes } from "./courses.ai-import.routes";
import { coursesCurriculumRoutes } from "./courses.curriculum.routes";
import { teacherCommsRoutes } from "./courses.learning.comms.teacher.routes";
import { teacherProgressRoutes } from "./courses.learning.progress.teacher.routes";
import { coursesLearningQuizzesRoutes } from "./courses.learning.quizzes.routes";
import {
  createCourse,
  deleteCourse,
  duplicateCourse,
  updateCourse,
} from "./courses.mutations";
import { coursesOpsClassesRoutes } from "./courses.ops.classes.routes";
import { teacherEnrollmentRoutes } from "./courses.ops.enrollment.teacher.routes";
import { getCourseDetail, listOwnCourses } from "./courses.queries";
import {
  courseSessionUser,
  json,
  teacherCoursesOpenApi,
} from "./courses.route-shared";

export const teacherCoursesRoutes = createRouter()
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/",
      operationId: "teacherListOwnCourses",
      middleware: [requirePermission("course:list-own")] as const,
      request: { query: courseListQuerySchema },
      responses: {
        200: {
          description: "Courses owned by the signed-in teacher",
          content: json(courseListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listOwnCourses(
          c.env.DB,
          courseSessionUser(c).id,
          c.req.valid("query"),
        ),
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "post",
      path: "/",
      operationId: "teacherCreateCourse",
      middleware: [requirePermission("course:create")] as const,
      request: {
        body: { required: true, content: json(createCourseRequestSchema) },
      },
      responses: {
        201: {
          description: "Course created",
          content: json(courseResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) => {
      const user = courseSessionUser(c);
      return c.json(
        {
          data: await createCourse(
            c.env,
            user.id,
            user.name,
            c.req.valid("json"),
          ),
        },
        201,
      );
    },
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "get",
      path: "/{id}",
      operationId: "teacherGetCourse",
      middleware: [requirePermission("course:get")] as const,
      request: { params: courseIdParamsSchema },
      responses: {
        200: {
          description: "Owned course detail",
          content: json(courseResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await getCourseDetail(
            c.env.DB,
            c.req.valid("param").id,
            courseSessionUser(c).id,
          ),
        },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "patch",
      path: "/{id}",
      operationId: "teacherUpdateCourse",
      middleware: [requirePermission("course:update-own")] as const,
      request: {
        params: courseIdParamsSchema,
        body: { required: true, content: json(updateCourseRequestSchema) },
      },
      responses: {
        200: {
          description: "Updated course",
          content: json(courseResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) => {
      const body = c.req.valid("json");
      if (body.status === "published") {
        const granted = await permissionsFor(
          c.env,
          sessionRole(c.get("session")),
        );
        if (!granted.includes("course:publish-own")) {
          throw new AppError(
            "FORBIDDEN",
            "You do not have permission to publish courses",
            403,
          );
        }
      }
      return c.json(
        {
          data: await updateCourse(
            c.env,
            courseSessionUser(c).id,
            c.req.valid("param").id,
            body,
          ),
        },
        200,
      );
    },
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "delete",
      path: "/{id}",
      operationId: "teacherDeleteCourse",
      middleware: [requirePermission("course:delete-own")] as const,
      request: { params: courseIdParamsSchema },
      responses: { 204: { description: "Course deleted" }, ...errorResponses },
    }),
    async (c) => {
      await deleteCourse(
        c.env,
        courseSessionUser(c).id,
        c.req.valid("param").id,
      );
      return c.body(null, 204);
    },
  )
  .openapi(
    createRoute({
      ...teacherCoursesOpenApi,
      method: "post",
      path: "/{id}/duplicate",
      operationId: "teacherDuplicateCourse",
      middleware: [requirePermission("course:create")] as const,
      request: {
        params: courseIdParamsSchema,
        body: {
          required: true,
          content: json(duplicateCourseRequestSchema),
        },
      },
      responses: {
        201: {
          description: "Duplicated course",
          content: json(courseResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await duplicateCourse(
            c.env,
            courseSessionUser(c).id,
            c.req.valid("param").id,
            c.req.valid("json"),
          ),
        },
        201,
      ),
  )
  .route("/", teacherEnrollmentRoutes)
  .route("/", coursesOpsClassesRoutes)
  .route("/", coursesLearningQuizzesRoutes)
  .route("/", teacherProgressRoutes)
  .route("/", teacherCommsRoutes)
  .route("/", coursesAiImportRoutes)
  .route("/", coursesCurriculumRoutes);
