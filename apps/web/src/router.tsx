import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  type ParsedLocation,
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
import { authClient } from "./lib/auth/client";
import { hasRole } from "./lib/auth/roles";
import { safeRedirect } from "./lib/auth/redirect";
import { hasTeacherLocalSession } from "./lib/portal-local-auth";
import * as Pages from "./route-components";

// Runs before rendering, so signed-out visitors never see protected screens.
async function requireSession({ location }: { location: ParsedLocation }) {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Unable to check your session.");
  if (!data)
    throw redirect({
      to: "/login",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
}

async function requireTeacherSession({
  location,
}: {
  location: ParsedLocation;
}) {
  if (hasTeacherLocalSession()) return;
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Unable to check your session.");
  if (!data) {
    throw redirect({
      to: "/login",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
  if (!hasRole(data.user.role, "teacher", "admin")) {
    throw redirect({ to: "/courses", replace: true });
  }
}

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

function redirectSearchPage<const Path extends string>(
  path: Path,
  Component: RouteComponent,
) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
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

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: Pages.LoginPage,
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect:
      typeof search.redirect === "string"
        ? safeRedirect(search.redirect)
        : undefined,
  }),
});

const routeTree = rootRoute.addChildren([
  publicPage("/", Pages.HomePage),
  publicPage("/landing", Pages.LandingPage),
  publicPage("/welcome-language", Pages.WelcomeLanguagePage),
  publicPage("/select-grade", Pages.SelectGradePage),
  publicPage("/select-medium", Pages.SelectMediumPage),
  redirectSearchPage("/create-account", Pages.CreateAccountPage),
  redirectSearchPage("/create-account/student", Pages.CreateAccountStudentPage),
  publicPage("/create-account/parent", Pages.CreateAccountParentPage),
  publicPage("/pick-subjects", Pages.PickSubjectsPage),
  publicPage("/preparing-courses", Pages.PreparingCoursesPage),
  publicPage("/forgot-password", Pages.ForgotPasswordPage),
  publicPage("/reset-password", Pages.ResetPasswordPage),
  publicPage("/home", Pages.SipNenaHomePage),
  publicPage("/courses", Pages.CoursesPage),
  publicPage("/teachers", Pages.StudentTeachersPage),
  publicPage("/teachers/$teacherId", Pages.StudentTeacherDetailPage),
  publicPage("/course", Pages.CourseDetailPage),
  publicPage("/courses/$courseId", Pages.CourseDetailPage),
  publicPage("/courses/$courseId/lesson", Pages.VideoLessonPage),
  publicPage("/courses/$courseId/materials", Pages.CourseMaterialsPage),
  publicPage("/courses/$courseId/qa", Pages.CourseQaPage),
  publicPage("/lesson", Pages.VideoLessonPage),
  publicPage("/quiz", Pages.QuizPage),
  publicPage("/quiz-result", Pages.QuizResultPage),
  publicPage("/course-completed", Pages.CourseCompletedPage),
  publicPage("/me", Pages.SipNenaProfilePage),
  publicPage("/profile", Pages.SipNenaProfilePage),
  publicPage("/past-papers", Pages.PastPapersPage),
  publicPage("/past-papers/$paperId", Pages.PastPaperDetailPage),
  publicPage("/term-tests", Pages.TermTestsPage),
  publicPage("/notes", Pages.NotesPage),
  publicPage("/live", Pages.LiveClassesPage),
  publicPage("/schedule", Pages.SchedulePage),
  publicPage("/doubts", Pages.DoubtsPage),
  publicPage("/parent", Pages.ParentDashboardPage),
  publicPage("/parent/child/$studentId", Pages.ParentChildPage),
  publicPage("/parent/link-request", Pages.ParentLinkRequestPage),
  teacherPage("/teacher", Pages.TeacherHomePage),
  teacherPage("/teacher/courses", Pages.TeacherCoursesPage),
  teacherPage("/teacher/courses/$courseId", Pages.TeacherCourseBuilderPage),
  teacherPage(
    "/teacher/courses/$courseId/preview",
    Pages.TeacherCoursePreviewPage,
  ),
  teacherPage(
    "/teacher/courses/$courseId/students",
    Pages.TeacherCourseStudentsPage,
  ),
  teacherPage("/teacher/students", Pages.TeacherStudentsPage),
  teacherPage("/teacher/assignments", Pages.TeacherAssignmentsPage),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/teacher/quizzes",
    beforeLoad: () => {
      throw redirect({
        to: "/teacher/exam-prep",
        search: { tab: "quizzes" },
        replace: true,
      });
    },
    component: Pages.TeacherQuizzesPage,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/teacher/exam-prep",
    beforeLoad: requireTeacherSession,
    validateSearch: (
      search: Record<string, unknown>,
    ): { tab?: "papers" | "quizzes" | "bank" | "reviews" } => {
      const tab = search.tab;
      if (
        tab === "papers" ||
        tab === "quizzes" ||
        tab === "bank" ||
        tab === "reviews"
      ) {
        return { tab };
      }
      return {};
    },
    component: Pages.TeacherExamPrepPage,
  }),
  teacherPage("/teacher/doubts", Pages.TeacherDoubtsPage),
  teacherPage("/teacher/schedule", Pages.TeacherSchedulePage),
  teacherPage("/teacher/profile", Pages.TeacherProfilePage),
  ...createAiyoquizRoutes(rootRoute, requireSession),
  publicPage("/admin", Pages.AdminPage),
  publicPage("/admin/teachers", Pages.AdminTeachersPage),
  publicPage("/admin/students", Pages.AdminStudentsPage),
  publicPage("/admin/links", Pages.AdminParentLinksPage),
  publicPage("/search", Pages.SearchPage),
  publicPage("/exam-prep", Pages.ExamPrepHubPage),
  publicPage("/assignments", Pages.StudentAssignmentsPage),
  publicPage("/live-ask", Pages.LiveAskHubPage),
  publicPage("/progress", Pages.ProgressPage),
  publicPage("/quiz-history", Pages.QuizHistoryPage),
  publicPage("/saved", Pages.SavedPage),
  publicPage("/downloads", Pages.DownloadsPage),
  publicPage("/notifications", Pages.NotificationsPage),
  publicPage("/help", Pages.HelpPage),
  publicPage("/terms", Pages.TermsPage),
  publicPage("/privacy", Pages.PrivacyPage),
  loginRoute,
  publicPage("/signup", Pages.SignupPage),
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
