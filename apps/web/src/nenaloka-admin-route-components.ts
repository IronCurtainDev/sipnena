import { lazyRouteComponent } from "@tanstack/react-router";

export const AdminParentLinksPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminParentLinksPage",
);

export const AdminParentLinkRequestsPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminParentLinkRequestsPage",
);

export const AdminParentLinkActivePage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminParentLinkActivePage",
);

export const AdminParentLinkNewPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminParentLinkNewPage",
);

export const AdminParentLinkReportsPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminParentLinkReportsPage",
);

export const AdminUsersPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminUsersPage",
);

export const AdminFilesPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminFilesPage",
);

export const AdminRolesPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminRolesPage",
);

export const AdminAuditPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminAuditPage",
);

export const AdminTeachersPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminTeachersPage",
);

export const AdminTeacherNewPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminTeacherNewPage",
);

export const AdminTeacherEditPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminTeacherEditPage",
);

export const AdminStudentsPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminStudentsPage",
);

export const AdminStudentNewPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminStudentNewPage",
);

export const AdminStudentEditPage = lazyRouteComponent(
  () => import("./routes/admin"),
  "AdminStudentEditPage",
);
