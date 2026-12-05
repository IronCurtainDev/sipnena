import {
  createRoute,
  redirect,
  type AnyRootRoute,
  type AnyRoute,
} from "@tanstack/react-router";
import { parseQuizSearch } from "./features/quiz/quiz-search";

function simpleRedirect(
  rootRoute: AnyRootRoute,
  from: string,
  to: string,
): AnyRoute {
  return createRoute({
    getParentRoute: () => rootRoute,
    path: from,
    beforeLoad: () => {
      throw redirect({ to, replace: true });
    },
    component: () => null,
  });
}

/**
 * Keeps older unprefixed student links (such as `/home`, `/courses`, `/notifications`)
 * working by redirecting them to their canonical `/student/*` URLs.
 */
export function createLegacyStudentRedirects(
  rootRoute: AnyRootRoute,
): AnyRoute[] {
  return [
    simpleRedirect(rootRoute, "/home", "/student"),
    simpleRedirect(rootRoute, "/student/home", "/student"),
    simpleRedirect(rootRoute, "/courses", "/student/courses"),
    simpleRedirect(rootRoute, "/course", "/student/course"),
    simpleRedirect(rootRoute, "/lesson", "/student/lesson"),
    simpleRedirect(rootRoute, "/course-completed", "/student/course-completed"),
    simpleRedirect(rootRoute, "/teachers", "/student/teachers"),
    simpleRedirect(rootRoute, "/me", "/student/me"),
    simpleRedirect(rootRoute, "/profile", "/student/profile"),
    simpleRedirect(rootRoute, "/past-papers", "/student/past-papers"),
    simpleRedirect(rootRoute, "/term-tests", "/student/term-tests"),
    simpleRedirect(rootRoute, "/notes", "/student/notes"),
    simpleRedirect(rootRoute, "/live", "/student/live"),
    simpleRedirect(rootRoute, "/schedule", "/student/schedule"),
    simpleRedirect(rootRoute, "/doubts", "/student/doubts"),
    simpleRedirect(rootRoute, "/search", "/student/search"),
    simpleRedirect(rootRoute, "/assignments", "/student/assignments"),
    simpleRedirect(rootRoute, "/live-ask", "/student/live-ask"),
    simpleRedirect(rootRoute, "/progress", "/student/progress"),
    simpleRedirect(rootRoute, "/quiz-history", "/student/quiz-history"),
    simpleRedirect(rootRoute, "/saved", "/student/saved"),
    simpleRedirect(rootRoute, "/downloads", "/student/downloads"),
    simpleRedirect(rootRoute, "/notifications", "/student/notifications"),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/courses/$courseId",
      beforeLoad: ({ params }) => {
        throw redirect({
          to: "/student/courses/$courseId",
          params,
          replace: true,
        });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/courses/$courseId/lesson",
      beforeLoad: ({ params, location }) => {
        throw redirect({
          to: "/student/courses/$courseId/lesson",
          params,
          search: location.search,
          replace: true,
        });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/courses/$courseId/materials",
      beforeLoad: ({ params }) => {
        throw redirect({
          to: "/student/courses/$courseId/materials",
          params,
          replace: true,
        });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/courses/$courseId/qa",
      beforeLoad: ({ params }) => {
        throw redirect({
          to: "/student/courses/$courseId/qa",
          params,
          replace: true,
        });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/teachers/$teacherId",
      beforeLoad: ({ params }) => {
        throw redirect({
          to: "/student/teachers/$teacherId",
          params,
          replace: true,
        });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/past-papers/$paperId",
      beforeLoad: ({ params }) => {
        throw redirect({
          to: "/student/past-papers/$paperId",
          params,
          replace: true,
        });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/quiz",
      validateSearch: parseQuizSearch,
      beforeLoad: ({ search }) => {
        throw redirect({ to: "/student/quiz", search, replace: true });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/quiz-result",
      validateSearch: parseQuizSearch,
      beforeLoad: ({ search }) => {
        throw redirect({ to: "/student/quiz-result", search, replace: true });
      },
      component: () => null,
    }),
  ];
}
