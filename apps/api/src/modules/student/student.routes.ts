import { createRoute } from "@hono/zod-openapi";
import {
  studentMeResponseSchema,
  updateStudentMeRequestSchema,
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
import { studentCoursesRoutes } from "../courses/student-courses.routes";
import { getStudentMe, updateStudentMe } from "./students.me";
import { studentTeachersRoutes } from "./student.teachers.routes";

const json = <T>(schema: T) => ({ "application/json": { schema } });
const tag = { tags: ["Student"], security: privateSecurity };

const router = createRouter();
router.use("*", authMiddleware, mutationGuard);

export const studentRoutes = router
  .openapi(
    createRoute({
      ...tag,
      method: "get",
      path: "/me",
      operationId: "getStudentMe",
      middleware: [requirePermission("student-profile:get-own")] as const,
      responses: {
        200: {
          description: "Signed-in student profile",
          content: json(studentMeResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        { data: await getStudentMe(c.env, c.get("session").user.id) },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...tag,
      method: "patch",
      path: "/me",
      operationId: "updateStudentMe",
      middleware: [requirePermission("student-profile:update-own")] as const,
      request: {
        body: { required: true, content: json(updateStudentMeRequestSchema) },
      },
      responses: {
        200: {
          description: "Updated student profile",
          content: json(studentMeResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await updateStudentMe(
            c.env,
            c.get("session").user.id,
            c.req.valid("json"),
          ),
        },
        200,
      ),
  )
  .route("/teachers", studentTeachersRoutes)
  .route("/courses", studentCoursesRoutes);
