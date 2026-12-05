import { AdminHubScreen } from "@/features/admin-ops/admin-hub-screen";
import {
  AdminParentLinkActiveScreen,
  AdminParentLinkNewScreen,
  AdminParentLinkReportsScreen,
  AdminParentLinkRequestsScreen,
} from "@/features/admin-ops/parent-links-operation-screens";
import { AdminParentLinksScreen } from "@/features/admin-ops/parent-links-screen";
import {
  AdminAuditScreen,
  AdminFilesScreen,
  AdminRolesScreen,
  AdminUsersScreen,
} from "@/features/admin-ops/platform-screens";
import {
  AdminStudentEditScreen,
  AdminStudentNewScreen,
} from "@/features/admin-ops/student-form-screen";
import { AdminStudentsScreen } from "@/features/admin-ops/students-screen";
import {
  AdminTeacherEditScreen,
  AdminTeacherNewScreen,
} from "@/features/admin-ops/teacher-form-screen";
import { AdminTeachersScreen } from "@/features/admin-ops/teachers-screen";

export function AdminPage() {
  return <AdminHubScreen />;
}

export function AdminTeachersPage() {
  return <AdminTeachersScreen />;
}

export function AdminTeacherNewPage() {
  return <AdminTeacherNewScreen />;
}

export function AdminTeacherEditPage() {
  return <AdminTeacherEditScreen />;
}

export function AdminStudentsPage() {
  return <AdminStudentsScreen />;
}

export function AdminStudentNewPage() {
  return <AdminStudentNewScreen />;
}

export function AdminStudentEditPage() {
  return <AdminStudentEditScreen />;
}

export function AdminParentLinksPage() {
  return <AdminParentLinksScreen />;
}

export function AdminParentLinkRequestsPage() {
  return <AdminParentLinkRequestsScreen />;
}

export function AdminParentLinkActivePage() {
  return <AdminParentLinkActiveScreen />;
}

export function AdminParentLinkNewPage() {
  return <AdminParentLinkNewScreen />;
}

export function AdminParentLinkReportsPage() {
  return <AdminParentLinkReportsScreen />;
}

export function AdminUsersPage() {
  return <AdminUsersScreen />;
}

export function AdminFilesPage() {
  return <AdminFilesScreen />;
}

export function AdminRolesPage() {
  return <AdminRolesScreen />;
}

export function AdminAuditPage() {
  return <AdminAuditScreen />;
}
