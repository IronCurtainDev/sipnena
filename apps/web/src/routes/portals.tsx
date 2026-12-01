import { AdminParentLinksScreen } from "@/features/admin-ops/parent-links-screen";
import { ParentLinkRequestScreen } from "@/features/parent/link-request-screen";
import { ParentDashboardScreen } from "@/features/parent/screen";
import { TeacherStudioHomeScreen } from "@/features/teacher/home-screen";
import { TeacherCoursesLibraryScreen } from "@/features/teacher/courses-library-screen";
import { TeacherCourseBuilderScreen } from "@/features/teacher/course-builder-screen";
import { TeacherCoursePreviewScreen } from "@/features/teacher/course-preview-screen";
import { CourseStudentsScreen } from "@/features/teacher/course-students-screen";
import { StudentsHubScreen } from "@/features/teacher/students-hub-screen";
import { TeacherAssignmentsScreen } from "@/features/teacher/assignments-screen";
import { TeacherDoubtsScreen } from "@/features/teacher/doubts-screen";
import { TeacherQuizzesScreen } from "@/features/teacher/quizzes-screen";
import { TeacherExamPrepScreen } from "@/features/exam-prep/teacher-screen";
import { TeacherScheduleScreen } from "@/features/teacher/schedule-screen";
import { AdminTeachersScreen } from "@/features/admin-ops/teachers-screen";
import { AdminStudentsScreen } from "@/features/admin-ops/students-screen";
import { TeacherProfileScreen } from "@/features/teacher/profile-screen";
import { StudentTeacherDetailScreen } from "@/features/student-teachers/detail-screen";
import { StudentTeachersScreen } from "@/features/student-teachers/screen";

export function ParentDashboardPage() {
  return <ParentDashboardScreen />;
}

export function ParentChildPage() {
  return <ParentDashboardScreen />;
}

export function ParentLinkRequestPage() {
  return <ParentLinkRequestScreen />;
}

export function AdminParentLinksPage() {
  return <AdminParentLinksScreen />;
}

export function TeacherHomePage() {
  return <TeacherStudioHomeScreen />;
}

export function TeacherCoursesPage() {
  return <TeacherCoursesLibraryScreen />;
}

export function TeacherCourseBuilderPage() {
  return <TeacherCourseBuilderScreen />;
}

export function TeacherCoursePreviewPage() {
  return <TeacherCoursePreviewScreen />;
}

export function TeacherStudentsPage() {
  return <StudentsHubScreen />;
}

export function TeacherCourseStudentsPage() {
  return <CourseStudentsScreen />;
}

export function TeacherAssignmentsPage() {
  return <TeacherAssignmentsScreen />;
}

export function TeacherQuizzesPage() {
  return <TeacherQuizzesScreen />;
}

export function TeacherExamPrepPage() {
  return <TeacherExamPrepScreen />;
}

export function TeacherDoubtsPage() {
  return <TeacherDoubtsScreen />;
}

export function TeacherSchedulePage() {
  return <TeacherScheduleScreen />;
}

export function AdminTeachersPage() {
  return <AdminTeachersScreen />;
}

export function AdminStudentsPage() {
  return <AdminStudentsScreen />;
}

export function TeacherProfilePage() {
  return <TeacherProfileScreen />;
}

export function StudentTeachersPage() {
  return <StudentTeachersScreen />;
}

export function StudentTeacherDetailPage() {
  return <StudentTeacherDetailScreen />;
}
