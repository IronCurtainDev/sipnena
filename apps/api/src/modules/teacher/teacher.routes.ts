import { createRoute } from "@hono/zod-openapi";
import {
  teacherMeResponseSchema,
  updateTeacherMeRequestSchema,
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
import { teacherCoursesRoutes } from "../courses/teacher-courses.routes";
import { getTeacherMe, updateTeacherMe } from "../teachers/teachers.me";

const json = <T>(schema: T) => ({ "application/json": { schema } });
const tag = { tags: ["Teacher"], security: privateSecurity };

const router = createRouter();
router.use("*", authMiddleware, mutationGuard);

export const teacherRoutes = router
  .openapi(
    createRoute({
      ...tag,
      method: "get",
      path: "/me",
      operationId: "getTeacherMe",
      middleware: [requirePermission("teacher-profile:get-own")] as const,
      responses: {
        200: {
          description: "Signed-in teacher profile",
          content: json(teacherMeResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        { data: await getTeacherMe(c.env, c.get("session").user.id) },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...tag,
      method: "patch",
      path: "/me",
      operationId: "updateTeacherMe",
      middleware: [requirePermission("teacher-profile:update-own")] as const,
      request: {
        body: { required: true, content: json(updateTeacherMeRequestSchema) },
      },
      responses: {
        200: {
          description: "Updated teacher profile",
          content: json(teacherMeResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await updateTeacherMe(
            c.env,
            c.get("session").user.id,
            c.req.valid("json"),
          ),
        },
        200,
      ),
  )
  .route("/courses", teacherCoursesRoutes);
