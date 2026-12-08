import { createRoute } from "@hono/zod-openapi";
import {
  studentPlayQuizResponseSchema,
  studentQuizAttemptRequestSchema,
  studentQuizAttemptResponseSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import { courseQuizIdParamsSchema } from "./courses.params";
import {
  getPublishedQuizForStudent,
  submitPublishedQuizAttemptForStudent,
} from "./courses.quizzes-student";
import {
  courseSessionUserId,
  json,
  studentCoursesOpenApi,
} from "./courses.route-shared";

export const studentQuizzesRoutes = createRouter()
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "get",
      path: "/quizzes/{quizId}",
      operationId: "studentGetCourseQuiz",
      middleware: [requirePermission("quiz:get-enrolled")] as const,
      request: { params: courseQuizIdParamsSchema },
      responses: {
        200: {
          description: "Published quiz for an enrolled student (no answers)",
          content: json(studentPlayQuizResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await getPublishedQuizForStudent(
            c.env,
            courseSessionUserId(c),
            c.req.valid("param").quizId,
          ),
        },
        200,
      ),
  )
  .openapi(
    createRoute({
      ...studentCoursesOpenApi,
      method: "post",
      path: "/quizzes/{quizId}/attempts",
      operationId: "studentSubmitCourseQuizAttempt",
      middleware: [requirePermission("quiz:get-enrolled")] as const,
      request: {
        params: courseQuizIdParamsSchema,
        body: {
          content: json(studentQuizAttemptRequestSchema),
          required: true,
        },
      },
      responses: {
        200: {
          description: "Score a quiz attempt and record progress",
          content: json(studentQuizAttemptResponseSchema),
        },
        ...errorResponses,
      },
    }),
    async (c) =>
      c.json(
        {
          data: await submitPublishedQuizAttemptForStudent(
            c.env,
            courseSessionUserId(c),
            c.req.valid("param").quizId,
            c.req.valid("json"),
          ),
        },
        200,
      ),
  );
