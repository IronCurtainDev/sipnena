import {
  createRoute,
  redirect,
  type AnyRootRoute,
  type AnyRoute,
  type ParsedLocation,
  type RouteComponent,
} from "@tanstack/react-router";
import { parseQuizSearch } from "./features/quiz/quiz-search";
import * as Pages from "./route-components";

export function createSipnenaPortalRoutes(
  rootRoute: AnyRootRoute,
  publicPage: (path: string, Component: RouteComponent) => AnyRoute,
  teacherPage: (path: string, Component: RouteComponent) => AnyRoute,
  requireTeacherSession: (ctx: {
    location: ParsedLocation;
  }) => void | Promise<void>,
): AnyRoute[] {
  return [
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
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/quiz",
      component: Pages.QuizPage,
      validateSearch: parseQuizSearch,
    }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/quiz-result",
      component: Pages.QuizResultPage,
      validateSearch: parseQuizSearch,
    }),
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
        } as never);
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
  ];
}
