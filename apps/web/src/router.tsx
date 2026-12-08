import {
  createRootRoute,
  createRoute,
  createRouter,
  type AnyRoute,
  type RouteComponent,
} from "@tanstack/react-router";
import { createAiyoquizRoutes } from "./aiyoquiz-routes";
import { AppShell } from "./components/layout/app-shell";
import {
  FullScreen,
  NotFoundPage,
  PagePending,
  RouteErrorPage,
} from "./components/layout/status-pages";
import { OrganizationGate } from "./features/organizations/organization-gate";
import {
  rejectAdminPortalAccess,
  requireAdminSession,
  requireParentSession,
  requireSession,
  requireStudentSession,
  requireTeacherSession,
} from "./lib/auth/route-guards";
import { requireLmsEnabled } from "./lib/api/lms-enabled";
import { safeRedirect } from "./lib/auth/redirect";
import { createLoginRoutes } from "./login-routes";
import * as Pages from "./route-components";
import { createNenalokaPortalRoutes } from "./nenaloka-portal-routes";

const rootRoute = createRootRoute({
  component: AppShell,
  notFoundComponent: () => (
    <FullScreen>
      <NotFoundPage />
    </FullScreen>
  ),
  errorComponent: (props) => (
    <FullScreen>
      <RouteErrorPage {...props} />
    </FullScreen>
  ),
});

const authLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: "auth",
  beforeLoad: requireLmsEnabled,
  component: Pages.AuthLayout,
});

const appLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: "app",
  beforeLoad: requireSession,
  component: Pages.AppLayout,
});

function authPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => authLayout,
    path,
    component: Component,
  });
}

function publicPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: Component,
  });
}

/** Public marketing/auth pages that stay closed while LMS is pre-launch. */
function lmsPublicPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    beforeLoad: requireLmsEnabled,
    component: Component,
  });
}

function portalPublicPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    beforeLoad: rejectAdminPortalAccess,
    component: Component,
  });
}

function redirectSearchPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    beforeLoad: requireLmsEnabled,
    component: Component,
    validateSearch: (
      search: Record<string, unknown>,
    ): { redirect?: string } => ({
      redirect:
        typeof search.redirect === "string"
          ? safeRedirect(search.redirect)
          : undefined,
    }),
  });
}

function adminPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    beforeLoad: requireAdminSession,
    component: Component,
  });
}

function teacherPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    beforeLoad: requireTeacherSession,
    component: Component,
  });
}

function studentPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    beforeLoad: requireStudentSession,
    component: Component,
  });
}

function parentPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    beforeLoad: requireParentSession,
    component: Component,
  });
}

function appPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
  options: { organizations?: boolean } = {},
) {
  return createRoute({
    getParentRoute: () => appLayout,
    path,
    wrapInSuspense: true,
    component: options.organizations
      ? () => (
          <OrganizationGate>
            <Component />
          </OrganizationGate>
        )
      : Component,
  });
}

const routeTree = rootRoute.addChildren([
  publicPage("/", Pages.HomePage),
  publicPage("/landing", Pages.LandingPage),
  publicPage("/coming-soon", Pages.ComingSoonPage),
  lmsPublicPage("/select-grade", Pages.SelectGradePage),
  lmsPublicPage("/select-medium", Pages.SelectMediumPage),
  redirectSearchPage("/create-account", Pages.CreateAccountPage),
  redirectSearchPage("/create-account/student", Pages.CreateAccountStudentPage),
  lmsPublicPage("/create-account/parent", Pages.CreateAccountParentPage),
  lmsPublicPage("/pick-subjects", Pages.PickSubjectsPage),
  lmsPublicPage("/preparing-courses", Pages.PreparingCoursesPage),
  lmsPublicPage("/forgot-password", Pages.ForgotPasswordPage),
  lmsPublicPage("/reset-password", Pages.ResetPasswordPage),
  ...createNenalokaPortalRoutes(
    rootRoute,
    publicPage as (path: string, Component: RouteComponent) => AnyRoute,
    portalPublicPage as (path: string, Component: RouteComponent) => AnyRoute,
    teacherPage as (path: string, Component: RouteComponent) => AnyRoute,
    adminPage as (path: string, Component: RouteComponent) => AnyRoute,
    studentPage as (path: string, Component: RouteComponent) => AnyRoute,
    parentPage as (path: string, Component: RouteComponent) => AnyRoute,
  ),
  ...createAiyoquizRoutes(
    rootRoute,
    requireTeacherSession,
    rejectAdminPortalAccess,
  ),
  ...createLoginRoutes(rootRoute, Pages),
  lmsPublicPage("/login/parent", Pages.LoginParentPage),
  lmsPublicPage("/login/google-complete", Pages.GoogleCompletePage),
  lmsPublicPage("/signup", Pages.SignupPage),
  authLayout.addChildren([authPage("/verify-email", Pages.VerifyEmailPage)]),
  appLayout.addChildren([
    appPage("/account", Pages.AccountPage),
    appPage("/files", Pages.FilesPage),
    appPage("/organizations", Pages.OrganizationsPage, { organizations: true }),
    appPage("/organizations/$organizationId", Pages.OrganizationPage, {
      organizations: true,
    }),
    appPage("/accept-invitation/$invitationId", Pages.AcceptInvitationPage, {
      organizations: true,
    }),
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultPendingComponent: PagePending,
  defaultErrorComponent: RouteErrorPage,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
