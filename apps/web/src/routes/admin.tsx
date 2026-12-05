import { AdminHubScreen } from "@/features/admin-ops/admin-hub-screen";
import { AdminParentLinksScreen } from "@/features/admin-ops/parent-links-screen";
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

export function AdminParentLinksPage() {
  return <AdminParentLinksScreen />;
}
