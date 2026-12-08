import {
  createRoute,
  type AnyRootRoute,
  type RouteComponent,
} from "@tanstack/react-router";
import { requireLmsEnabled } from "./lib/api/lms-enabled";
import { safeAdminRedirect, safeRedirect } from "./lib/auth/redirect";

type LoginPage = RouteComponent;

export function createLoginRoutes(
  rootRoute: AnyRootRoute,
  pages: {
    LoginPage: LoginPage;
    LoginStudentPage: LoginPage;
    LoginTeacherPage: LoginPage;
    LoginAdminPage: LoginPage;
  },
) {
  const redirectSearch = (search: Record<string, unknown>) => ({
    redirect:
      typeof search.redirect === "string"
        ? safeRedirect(search.redirect)
        : undefined,
  });

  return [
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/login",
      beforeLoad: requireLmsEnabled,
      component: pages.LoginPage,
      validateSearch: redirectSearch,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/login/student",
      beforeLoad: requireLmsEnabled,
      component: pages.LoginStudentPage,
      validateSearch: redirectSearch,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/login/teacher",
      beforeLoad: requireLmsEnabled,
      component: pages.LoginTeacherPage,
      validateSearch: redirectSearch,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/login/admin",
      beforeLoad: requireLmsEnabled,
      component: pages.LoginAdminPage,
      validateSearch: (search: Record<string, unknown>) => ({
        redirect:
          typeof search.redirect === "string"
            ? safeAdminRedirect(search.redirect)
            : undefined,
      }),
    }),
  ];
}
