import { createRoute } from "@hono/zod-openapi";
import {
  courseCatalogListResponseSchema,
  courseCatalogQuerySchema,
  courseIdParamsSchema,
  courseResponseSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import { studentCommsRoutes } from "./courses.learning.comms.student.routes";
import { studentQuizzesRoutes } from "./courses.learning.quizzes.student.routes";
import { studentProgressRoutes } from "./courses.learning.progress.student.routes";
import { studentEnrollmentRoutes } from "./courses.ops.enrollment.student.routes";
import { getCourseDetail, listCatalogCourses } from "./courses.queries";
import {
  courseSessionUser,
  courseSessionUserId,
  json,
  studentCoursesOpenApi,
} from "./courses.route-shared";

export const studentCoursesRoutes = createRouter()
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "get",
      path: "/catalog",
      operationId: "studentListCourseCatalog",
      middleware: [requirePermission("course:list-catalog")] as const,
      request: { query: courseCatalogQuerySchema },
      responses: {
        200: {
          description:
            "Published courses the student is enrolled in (teacher-assigned)",
          content: json(courseCatalogListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        await listCatalogCourses(
          c.env.DB,
          courseSessionUserId(c),
          c.req.valid("query"),
        ),
        200,
      ),
  )
  .route("/", studentEnrollmentRoutes)
  .route("/", studentProgressRoutes)
  .route("/", studentCommsRoutes)
  .route("/", studentQuizzesRoutes)
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "get",
      path: "/{id}",
      operationId: "studentGetCourse",
      middleware: [requirePermission("course:get")] as const,
      request: { params: courseIdParamsSchema },
      responses: {
        200: {
          description: "Course detail for enrolled or catalog reader",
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
  );
