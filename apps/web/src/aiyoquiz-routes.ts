import {
  createRoute,
  redirect,
  type AnyRootRoute,
  type ParsedLocation,
} from "@tanstack/react-router";
import * as Pages from "./route-components";

export function createAiyoquizRoutes(
  rootRoute: AnyRootRoute,
  requireSession: (ctx: { location: ParsedLocation }) => Promise<void>,
) {
  return [
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz",
      beforeLoad: async (ctx) => {
        await requireSession(ctx);
        throw redirect({ to: "/aiyoquiz/studio" });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/teacher/aiyoquiz",
      beforeLoad: async (ctx) => {
        await requireSession(ctx);
        throw redirect({ to: "/aiyoquiz/studio" });
      },
      component: () => null,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio",
      beforeLoad: requireSession,
      component: Pages.AiyoQuizStudioPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio/new",
      beforeLoad: requireSession,
      component: Pages.AiyoQuizStudioNewPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio/import",
      beforeLoad: requireSession,
      component: Pages.AiyoQuizStudioImportPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio/$quizId/edit",
      beforeLoad: requireSession,
      component: Pages.AiyoQuizStudioEditPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/aiyoquiz/studio/$quizId/reports",
      beforeLoad: requireSession,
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
      beforeLoad: requireSession,
      component: Pages.AiyoQuizHostPage,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/student/aiyoquiz/join",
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
