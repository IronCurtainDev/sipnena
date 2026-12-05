import { lazyRouteComponent } from "@tanstack/react-router";

export const PastPapersPage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "PastPapersPage",
);

export const PastPaperDetailPage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "PastPaperDetailPage",
);

export const TermTestsPage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "TermTestsPage",
);

export const NotesPage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "NotesPage",
);

export const CourseMaterialsPage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "CourseMaterialsPage",
);

export const LiveClassesPage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "LiveClassesPage",
);

export const SchedulePage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "SchedulePage",
);

export const DoubtsPage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "DoubtsPage",
);

export const CourseQaPage = lazyRouteComponent(
  () => import("./routes/curriculum"),
  "CourseQaPage",
);

export const ParentDashboardPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "ParentDashboardPage",
);

export const ParentChildPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "ParentChildPage",
);

export const ParentLinkRequestPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "ParentLinkRequestPage",
);

export const ParentProgressPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "ParentProgressPage",
);

export const ParentIssuesPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "ParentIssuesPage",
);

export const ParentSchedulePage = lazyRouteComponent(
  () => import("./routes/portals"),
  "ParentSchedulePage",
);

export const AdminParentLinksPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "AdminParentLinksPage",
);

export const TeacherHomePage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherHomePage",
);

export const TeacherCoursesPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherCoursesPage",
);

export const TeacherCourseBuilderPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherCourseBuilderPage",
);

export const TeacherCoursePreviewPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherCoursePreviewPage",
);

export const TeacherStudentsPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherStudentsPage",
);

export const TeacherCourseStudentsPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherCourseStudentsPage",
);

export const TeacherAssignmentsPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherAssignmentsPage",
);

export const TeacherQuizzesPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherQuizzesPage",
);

export const TeacherDoubtsPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherDoubtsPage",
);

export const TeacherSchedulePage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherSchedulePage",
);

export const TeacherProfilePage = lazyRouteComponent(
  () => import("./routes/portals"),
  "TeacherProfilePage",
);

export const AiyoQuizStudioPage = lazyRouteComponent(
  () => import("./routes/aiyoquiz"),
  "AiyoQuizStudioPage",
);

export const AiyoQuizJoinPage = lazyRouteComponent(
  () => import("./routes/aiyoquiz"),
  "AiyoQuizJoinPage",
);

export const AiyoQuizPlayPage = lazyRouteComponent(
  () => import("./routes/aiyoquiz"),
  "AiyoQuizPlayPage",
);

export const AiyoQuizStudioNewPage = lazyRouteComponent(
  () => import("./routes/aiyoquiz-editor"),
  "AiyoQuizStudioNewPage",
);

export const AiyoQuizStudioEditPage = lazyRouteComponent(
  () => import("./routes/aiyoquiz-editor"),
  "AiyoQuizStudioEditPage",
);

export const AiyoQuizStudioImportPage = lazyRouteComponent(
  () => import("./routes/aiyoquiz-import"),
  "AiyoQuizStudioImportPage",
);

export const AiyoQuizStudioReportPage = lazyRouteComponent(
  () => import("./routes/aiyoquiz-report"),
  "AiyoQuizStudioReportPage",
);

export const AiyoQuizHostPage = lazyRouteComponent(
  () => import("./routes/aiyoquiz-host"),
  "AiyoQuizHostPage",
);

export const AdminTeachersPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "AdminTeachersPage",
);

export const AdminTeacherNewPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "AdminTeacherNewPage",
);

export const AdminTeacherEditPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "AdminTeacherEditPage",
);

export const StudentTeachersPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "StudentTeachersPage",
);

export const StudentTeacherDetailPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "StudentTeacherDetailPage",
);

export const AdminStudentsPage = lazyRouteComponent(
  () => import("./routes/portals"),
  "AdminStudentsPage",
);

export const SearchPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "SearchPage",
);

export const LiveAskHubPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "LiveAskHubPage",
);

export const ProgressPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "ProgressPage",
);

export const QuizHistoryPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "QuizHistoryPage",
);

export const SavedPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "SavedPage",
);

export const DownloadsPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "DownloadsPage",
);

export const NotificationsPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "NotificationsPage",
);

export const HelpPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "HelpPage",
);

export const TermsPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "TermsPage",
);

export const PrivacyPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "PrivacyPage",
);

export const StudentAssignmentsPage = lazyRouteComponent(
  () => import("./routes/utilities"),
  "StudentAssignmentsPage",
);
