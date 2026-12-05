import {
  AlertTriangle,
  BarChart3,
  Calendar,
  ClipboardList,
  FileCheck2,
  Files,
  GraduationCap,
  LayoutDashboard,
  Library,
  Link2,
  MessageCircleQuestion,
  Radio,
  Presentation,
  ShieldCheck,
  UserPlus,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { DemoRole } from "@/lib/prototype-state";
import { STUDENT_NAV_GROUPS } from "./student-nav";

export { MOBILE_TABS_BY_ROLE } from "./mobile-tabs";

export interface PortalNavLink {
  to: string;
  icon: LucideIcon;
  label: string;
  matchPrefix?: string;
  newTab?: boolean;
  /** Render at the bottom of the sidebar, above the footer card. */
  pinnedBottom?: boolean;
}

export interface PortalNavGroup {
  title: string;
  items: PortalNavLink[];
}

export const ROLE_ENTRY_ROUTE: Record<DemoRole, string> = {
  student: "/student",
  parent: "/parent",
  teacher: "/teacher",
  admin: "/admin",
};

export const ROLE_LABELS: Record<DemoRole, string> = {
  student: "Student",
  parent: "Parent",
  teacher: "Teacher",
  admin: "Admin",
};

export const PORTAL_NAV_GROUPS: Record<DemoRole, PortalNavGroup[]> = {
  student: STUDENT_NAV_GROUPS,
  parent: [
    {
      title: "Children & Monitoring",
      items: [
        {
          to: "/parent",
          icon: Users,
          label: "My children",
        },
        {
          to: "/parent/progress",
          icon: BarChart3,
          label: "Student progress",
        },
        {
          to: "/parent/issues",
          icon: AlertTriangle,
          label: "Issues & alerts",
        },
        {
          to: "/parent/schedule",
          icon: Calendar,
          label: "Tuition timetable",
        },
        {
          to: "/parent/link-request",
          icon: UserPlus,
          label: "Link a child",
        },
      ],
    },
  ],
  teacher: [
    {
      title: "Tutor Studio",
      items: [
        {
          to: "/teacher",
          icon: GraduationCap,
          label: "Studio Overview",
        },
        {
          to: "/teacher/courses",
          icon: Library,
          label: "Courses",
        },
        {
          to: "/teacher/students",
          icon: GraduationCap,
          label: "Students",
        },
        {
          to: "/teacher/quizzes",
          icon: ClipboardList,
          label: "Quizzes",
        },
        {
          to: "/teacher/assignments",
          icon: FileCheck2,
          label: "Assignments",
        },
        {
          to: "/teacher/doubts",
          icon: MessageCircleQuestion,
          label: "Student Doubt Queue",
        },
        {
          to: "/teacher/schedule",
          icon: Radio,
          label: "My Live Broadcasts",
        },
        {
          to: "/teacher/profile",
          icon: UserRound,
          label: "My profile",
        },
        {
          to: "/aiyoquiz/studio",
          newTab: true,
          pinnedBottom: true,
          icon: Presentation,
          label: "AiyoSlide",
        },
      ],
    },
  ],
  admin: [
    {
      title: "School operations",
      items: [
        {
          to: "/admin",
          icon: LayoutDashboard,
          label: "Admin Home",
        },
        {
          to: "/admin/teachers",
          icon: GraduationCap,
          label: "Teachers",
        },
        {
          to: "/admin/students",
          icon: Users,
          label: "Students",
        },
        {
          to: "/admin/links",
          icon: Link2,
          label: "Parent links",
          matchPrefix: "/admin/links",
        },
      ],
    },
    {
      title: "Platform",
      items: [
        {
          to: "/admin/users",
          icon: Users,
          label: "Users",
        },
        {
          to: "/admin/files",
          icon: Files,
          label: "Files",
        },
        {
          to: "/admin/roles",
          icon: ShieldCheck,
          label: "Roles",
        },
        {
          to: "/admin/audit",
          icon: ClipboardList,
          label: "Audit log",
        },
      ],
    },
  ],
};
