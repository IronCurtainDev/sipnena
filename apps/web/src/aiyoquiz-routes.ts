import {
  createRoute,
  redirect,
  type AnyRootRoute,
  type ParsedLocation,
} from "@tanstack/react-router";
import * as Pages from "./route-components";

type Guard = (ctx: { location: ParsedLocation }) => Promise<void>;

export function createAiyoquizRoutes(
  rootRoute: AnyRootRoute,
  requireTeacherSession: Guard,
  rejectAdminPortalAccess: () => Promise<void>,
) {
  return [
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz",
      beforeLoad: async (ctx) => {
        await requireTeacherSession(ctx);
        throw redirect({ to: "/aiyoquiz/studio" });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/teacher/aiyoquiz",
      beforeLoad: async (ctx) => {
        await requireTeacherSession(ctx);
        throw redirect({ to: "/aiyoquiz/studio" });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio",
      beforeLoad: requireTeacherSession,
      component: Pages.AiyoQuizStudioPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio/new",
      beforeLoad: requireTeacherSession,
      component: Pages.AiyoQuizStudioNewPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio/import",
      beforeLoad: requireTeacherSession,
      component: Pages.AiyoQuizStudioImportPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio/$quizId/edit",
      beforeLoad: requireTeacherSession,
      component: Pages.AiyoQuizStudioEditPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio/$quizId/reports",
      beforeLoad: requireTeacherSession,
      validateSearch: (
        search: Record<string, unknown>,
      ): { session?: string } => ({
        session:
          typeof search.session === "string" ? search.session : undefined,
      }),
      component: Pages.AiyoQuizStudioReportPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/host/$sessionId",
      beforeLoad: requireTeacherSession,
      component: Pages.AiyoQuizHostPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/student/aiyoquiz/join",
      beforeLoad: rejectAdminPortalAccess,
      validateSearch: (search: Record<string, unknown>): { code?: string } => ({
        code:
          typeof search.code === "string"
            ? search.code.slice(0, 6).toUpperCase()
            : undefined,
      }),
      component: Pages.AiyoQuizJoinPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/student/aiyoquiz/play/$joinCode",
      beforeLoad: rejectAdminPortalAccess,
      component: Pages.AiyoQuizPlayPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/join",
      validateSearch: (search: Record<string, unknown>): { code?: string } => ({
        code:
          typeof search.code === "string"
            ? search.code.slice(0, 6).toUpperCase()
            : undefined,
      }),
      beforeLoad: ({ search }) => {
        throw redirect({
          to: "/student/aiyoquiz/join",
          search,
          replace: true,
        });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/play/$joinCode",
      beforeLoad: ({ params }) => {
        throw redirect({
          to: "/student/aiyoquiz/play/$joinCode",
          params,
          replace: true,
        });
      },
      component: () => null,
    }),
  ];
}
