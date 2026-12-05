import { createRoute, z } from "@hono/zod-openapi";
import {
  courseQuestionSchema,
  courseQuizSchema,
  opsListQuerySchema,
  quizResponseSchema,
  quizzesListResponseSchema,
  saveQuizRequestSchema,
} from "@repo/contracts";
import { requirePermission } from "../../middleware/auth.middleware";
import { createRouter, errorResponses } from "../../openapi/router";
import {
  deleteQuiz,
  getQuiz,
  listOwnQuizzes,
  saveQuiz,
  updateQuiz,
} from "./courses.quizzes";
import { courseQuizIdParamsSchema } from "./courses.params";
import {
  courseSessionUserId,
  teacherCoursesOpenApi,
  json,
} from "./courses.route-shared";

const courseQuizDetailResponseSchema = z
  .object({
    data: courseQuizSchema.extend({
      questions: z.array(courseQuestionSchema),
    }),
  })
  .meta({ id: "CourseQuizDetailResponse" });

const listQuizzesRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "get",
  path: "/quizzes",
  operationId: "listCourseQuizzes",
  middleware: [requirePermission("quiz:list-own")] as const,
  request: { query: opsListQuerySchema },
  responses: {
    200: {
      description: "Own course quizzes",
      content: json(quizzesListResponseSchema),
    },
    ...errorResponses,
  },
});

const saveQuizRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "post",
  path: "/quizzes",
  operationId: "saveCourseQuiz",
  middleware: [requirePermission("quiz:create-own")] as const,
  request: {
    body: { required: true, content: json(saveQuizRequestSchema) },
  },
  responses: {
    201: { description: "Quiz created", content: json(quizResponseSchema) },
    ...errorResponses,
  },
});

const getQuizRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "get",
  path: "/quizzes/{quizId}",
  operationId: "getCourseQuiz",
  middleware: [requirePermission("quiz:list-own")] as const,
  request: { params: courseQuizIdParamsSchema },
  responses: {
    200: {
      description: "Quiz with questions",
      content: json(courseQuizDetailResponseSchema),
    },
    ...errorResponses,
  },
});

const updateQuizRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "patch",
  path: "/quizzes/{quizId}",
  operationId: "updateCourseQuiz",
  middleware: [requirePermission("quiz:update-own")] as const,
  request: {
    params: courseQuizIdParamsSchema,
    body: { required: true, content: json(saveQuizRequestSchema) },
  },
  responses: {
    200: { description: "Updated quiz", content: json(quizResponseSchema) },
    ...errorResponses,
  },
});

const deleteQuizRoute = createRoute({
  ...teacherCoursesOpenApi,
  method: "delete",
  path: "/quizzes/{quizId}",
  operationId: "deleteCourseQuiz",
  middleware: [requirePermission("quiz:delete-own")] as const,
  request: { params: courseQuizIdParamsSchema },
  responses: { 204: { description: "Quiz deleted" }, ...errorResponses },
});

export const coursesLearningQuizzesRoutes = createRouter()
  .openapi(listQuizzesRoute, async (c) =>
    c.json(
      await listOwnQuizzes(c.env, courseSessionUserId(c), c.req.valid("query")),
      200,
    ),
  )
  .openapi(saveQuizRoute, async (c) =>
    c.json(
      {
        data: await saveQuiz(
          c.env,
          courseSessionUserId(c),
          c.req.valid("json"),
        ),
      },
      201,
    ),
  )
  .openapi(getQuizRoute, async (c) =>
    c.json(
      {
        data: await getQuiz(
          c.env,
          courseSessionUserId(c),
          c.req.valid("param").quizId,
        ),
      },
      200,
    ),
  )
  .openapi(updateQuizRoute, async (c) =>
    c.json(
      {
        data: await updateQuiz(
          c.env,
          courseSessionUserId(c),
          c.req.valid("param").quizId,
          c.req.valid("json"),
        ),
      },
      200,
    ),
  )
  .openapi(deleteQuizRoute, async (c) => {
    await deleteQuiz(
      c.env,
      courseSessionUserId(c),
      c.req.valid("param").quizId,
    );
    return c.body(null, 204);
  });
