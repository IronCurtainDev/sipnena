import { BillingScreen } from "@/features/billing/billing-screen";
import { PaymentStatusScreen } from "@/features/billing/payment-status-screen";
import { ParentDashboardScreen } from "@/features/parent/screen";
import { TeacherStudioHomeScreen } from "@/features/teacher/home-screen";
import { TeacherCoursesLibraryScreen } from "@/features/teacher/courses-library-screen";
import { TeacherCourseBuilderScreen } from "@/features/teacher/course-builder-screen";
import { TeacherCoursePreviewScreen } from "@/features/teacher/course-preview-screen";
import { TeacherClassesScreen } from "@/features/teacher/classes-screen";
import { TeacherStudentsScreen } from "@/features/teacher/students-screen";
import { TeacherAssignmentsScreen } from "@/features/teacher/assignments-screen";
import { TeacherDoubtsScreen } from "@/features/teacher/doubts-screen";
import { TeacherQuizzesScreen } from "@/features/teacher/quizzes-screen";
import { TeacherExamPrepScreen } from "@/features/exam-prep/teacher-screen";
import { TeacherScheduleScreen } from "@/features/teacher/schedule-screen";
import { AdminTeachersScreen } from "@/features/admin-ops/teachers-screen";
import { AdminStudentsScreen } from "@/features/admin-ops/students-screen";
import { TeacherProfileScreen } from "@/features/teacher/profile-screen";

export function PaymentStatusPage() {
  return <PaymentStatusScreen />;
}

export function BillingPage() {
  return <BillingScreen />;
}

export function ParentDashboardPage() {
  return <ParentDashboardScreen />;
}

export function ParentChildPage() {
  return <ParentDashboardScreen />;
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

export function TeacherClassesPage() {
  return <TeacherClassesScreen />;
}

export function TeacherStudentsPage() {
  return <TeacherStudentsScreen />;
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
