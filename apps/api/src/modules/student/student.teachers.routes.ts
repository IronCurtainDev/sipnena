import { createRoute } from "@hono/zod-openapi";
import {
  teacherDirectoryIdParamsSchema,
  teacherDirectoryListQuerySchema,
  teacherDirectoryListResponseSchema,
  teacherDirectoryResponseSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import {
  createRouter,
  errorResponses,
  privateSecurity,
} from "../../openapi/router";
import {
  getTeacherDirectoryCard,
  listTeacherDirectory,
} from "../teachers/teachers.directory";

const json = <T>(schema: T) => ({ "application/json": { schema } });
const tag = { tags: ["Student"], security: privateSecurity };

export const studentTeachersRoutes = createRouter()
  .openapi(
    createRoute({
      ...tag,
      method: "get",
      path: "/",
      operationId: "studentListTeachersDirectory",
      middleware: [requirePermission("teacher:list-directory")] as const,
      request: { query: teacherDirectoryListQuerySchema },
      responses: {
        200: {
          description: "Public teacher directory",
          content: json(teacherDirectoryListResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(await listTeacherDirectory(c.env, c.req.valid("query")), 200),
  )
  .openapi(
    createRoute({
      ...tag,
      method: "get",
      path: "/{teacherId}",
      operationId: "studentGetTeacherDirectory",
      middleware: [requirePermission("teacher:get-directory")] as const,
      request: { params: teacherDirectoryIdParamsSchema },
      responses: {
        200: {
          description: "Public teacher directory profile",
          content: json(teacherDirectoryResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await getTeacherDirectoryCard(
            c.env,
            c.req.valid("param").teacherId,
          ),
        },
        200,
      ),
  );
